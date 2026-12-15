import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { Course } from '@/types/database';

export interface DailyActivityRow {
  activity_date: string;
  minutes_learned: number;
  lessons_completed: number;
  questions_answered: number;
  xp_earned: number;
}

export interface UserStatistics {
  totalMinutes: number;
  todayMinutes: number;
  lessonsCompleted: number;
  quizzesCompleted: number;
  averageScore: number;
  recentActivity: DailyActivityRow[];
}

export interface EnrollmentWithCourse {
  id: string;
  status: 'active' | 'completed';
  enrolled_at: string;
  course: Course;
}

export const analyticsService = {
  async getUserStatistics(userId: string): Promise<UserStatistics> {
    const empty: UserStatistics = {
      totalMinutes: 0,
      todayMinutes: 0,
      lessonsCompleted: 0,
      quizzesCompleted: 0,
      averageScore: 0,
      recentActivity: [],
    };

    if (!supabase || !isSupabaseConfigured) return empty;

    const today = new Date().toISOString().slice(0, 10);

    const [{ data: dailyRows }, { data: attempts }] = await Promise.all([
      supabase
        .from('user_daily_activity')
        .select('activity_date, minutes_learned, lessons_completed, questions_answered, xp_earned')
        .eq('user_id', userId)
        .order('activity_date', { ascending: false })
        .limit(30),
      supabase
        .from('quiz_attempts')
        .select('score')
        .eq('user_id', userId)
        .eq('status', 'completed'),
    ]);

    const activity = (dailyRows as DailyActivityRow[] | null) ?? [];
    const completedAttempts = (attempts as Array<{ score: number }> | null) ?? [];

    const totalMinutes = activity.reduce((sum, r) => sum + (r.minutes_learned || 0), 0);
    const lessonsCompleted = activity.reduce((sum, r) => sum + (r.lessons_completed || 0), 0);
    const todayRow = activity.find((r) => r.activity_date === today);
    const averageScore =
      completedAttempts.length > 0
        ? Math.round(
            completedAttempts.reduce((sum, a) => sum + (a.score || 0), 0) /
              completedAttempts.length,
          )
        : 0;

    return {
      totalMinutes,
      todayMinutes: todayRow?.minutes_learned ?? 0,
      lessonsCompleted,
      quizzesCompleted: completedAttempts.length,
      averageScore,
      recentActivity: activity,
    };
  },

  async getUserEnrollments(userId: string): Promise<EnrollmentWithCourse[]> {
    if (!supabase || !isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('user_course_enrollments')
      .select('id, status, enrolled_at, course:courses(*)')
      .eq('user_id', userId)
      .order('enrolled_at', { ascending: false });

    if (error || !data) return [];

    return (data as unknown as Array<{
      id: string;
      status: 'active' | 'completed';
      enrolled_at: string;
      course: Course | null;
    }>)
      .filter((row): row is EnrollmentWithCourse => Boolean(row.course));
  },
};
