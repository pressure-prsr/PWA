import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export interface LessonProgressRecord {
  id: string;
  user_id: string;
  lesson_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completion_percentage: number;
  last_accessed_at: string;
  completed_at: string | null;
}

export const progressService = {
  async enrollCourse(userId: string, courseId: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) return { error: null };

    const { error } = await supabase
      .from('user_course_enrollments')
      .upsert({ user_id: userId, course_id: courseId, status: 'active' }, { onConflict: 'user_id,course_id' });

    return { error: error?.message ?? null };
  },

  async getLessonProgress(
    userId: string,
    lessonId: string,
  ): Promise<LessonProgressRecord | null> {
    if (!supabase || !isSupabaseConfigured) return null;

    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .maybeSingle();

    if (error) return null;
    return data as LessonProgressRecord | null;
  },

  async markLessonInProgress(userId: string, lessonId: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) return { error: null };

    const existing = await this.getLessonProgress(userId, lessonId);
    if (existing?.status === 'completed') {
      return { error: null };
    }

    const { error } = await supabase.from('user_lesson_progress').upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        status: 'in_progress',
        completion_percentage: existing?.completion_percentage ?? 50,
        last_accessed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,lesson_id' },
    );

    return { error: error?.message ?? null };
  },

  async markLessonCompleted(
    userId: string,
    lessonId: string,
    minutesLearned = 5,
  ): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const now = new Date().toISOString();
    const { error } = await supabase.from('user_lesson_progress').upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        status: 'completed',
        completion_percentage: 100,
        last_accessed_at: now,
        completed_at: now,
      },
      { onConflict: 'user_id,lesson_id' },
    );

    if (error) return { error: error.message };

    const today = now.slice(0, 10);
    const { data: daily } = await supabase
      .from('user_daily_activity')
      .select('minutes_learned, lessons_completed')
      .eq('user_id', userId)
      .eq('activity_date', today)
      .maybeSingle();

    await supabase.from('user_daily_activity').upsert(
      {
        user_id: userId,
        activity_date: today,
        minutes_learned: ((daily as { minutes_learned?: number } | null)?.minutes_learned ?? 0) + minutesLearned,
        lessons_completed: ((daily as { lessons_completed?: number } | null)?.lessons_completed ?? 0) + 1,
      },
      { onConflict: 'user_id,activity_date' },
    );

    return { error: null };
  },
};
