import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export interface UserXpRecord {
  user_id: string;
  total_xp: number;
  current_level: number;
  updated_at: string;
}

export interface XpTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  idempotency_key: string;
  created_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement_type: 'xp_total' | 'streak_days' | 'lessons_completed' | 'quizzes_passed';
  requirement_value: number;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
}

export interface UserStreak {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
}

export interface GamificationSummary {
  totalXp: number;
  currentLevel: number;
  nextLevelXp: number;
  xpProgressPercent: number;
  currentStreak: number;
  longestStreak: number;
  achievements: Array<Achievement & { earned: boolean; earnedAt: string | null }>;
  transactions: XpTransaction[];
}

export function calculateLevelProgress(totalXp: number): {
  currentLevel: number;
  nextLevelXp: number;
  xpProgressPercent: number;
} {
  const safeXp = Math.max(0, totalXp);
  const currentLevel = Math.max(1, Math.floor(safeXp / 100) + 1);
  const currentLevelFloor = (currentLevel - 1) * 100;
  const nextLevelXp = currentLevel * 100;
  const xpProgressPercent = Math.min(100, Math.max(0, safeXp - currentLevelFloor));

  return { currentLevel, nextLevelXp, xpProgressPercent };
}

export const gamificationService = {
  async getSummary(userId?: string): Promise<GamificationSummary> {
    const empty: GamificationSummary = {
      totalXp: 0,
      currentLevel: 1,
      nextLevelXp: 100,
      xpProgressPercent: 0,
      currentStreak: 0,
      longestStreak: 0,
      achievements: [],
      transactions: [],
    };

    if (!supabase || !isSupabaseConfigured || !userId) return empty;

    const [xpRes, streakRes, achievementsRes, earnedRes, txRes] = await Promise.all([
      supabase.from('user_xp').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('user_streaks').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('achievements').select('*').order('requirement_value', { ascending: true }),
      supabase.from('user_achievements').select('*').eq('user_id', userId),
      supabase
        .from('xp_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    const xpData = xpRes.data as UserXpRecord | null;
    const streakData = streakRes.data as UserStreak | null;
    const allAchievements = (achievementsRes.data as Achievement[] | null) ?? [];
    const earnedList = (earnedRes.data as UserAchievement[] | null) ?? [];
    const earnedMap = new Map(earnedList.map((e) => [e.achievement_id, e.earned_at]));

    const totalXp = xpData?.total_xp ?? 0;
    const progress = calculateLevelProgress(totalXp);

    return {
      totalXp,
      currentLevel: xpData?.current_level ?? progress.currentLevel,
      nextLevelXp: progress.nextLevelXp,
      xpProgressPercent: progress.xpProgressPercent,
      currentStreak: streakData?.current_streak ?? 0,
      longestStreak: streakData?.longest_streak ?? 0,
      achievements: allAchievements.map((a) => ({
        ...a,
        earned: earnedMap.has(a.id),
        earnedAt: earnedMap.get(a.id) ?? null,
      })),
      transactions: (txRes.data as XpTransaction[] | null) ?? [],
    };
  },

  async awardXp(
    amount: number,
    reason: string,
    idempotencyKey: string,
  ): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase.rpc('award_user_xp', {
      p_amount: amount,
      p_reason: reason,
      p_idempotency_key: idempotencyKey,
    });

    return { error: error?.message ?? null };
  },
};
