import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { Course } from '@/types/database';

export const favoritesService = {
  async getFavoriteCourses(userId: string): Promise<Course[]> {
    if (!supabase || !isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('user_favorites')
      .select('course:courses(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return (data as unknown as Array<{ course: Course | null }>)
      .map((r) => r.course)
      .filter((c): c is Course => Boolean(c));
  },

  async addFavorite(userId: string, courseId: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase
      .from('user_favorites')
      .upsert({ user_id: userId, course_id: courseId }, { onConflict: 'user_id,course_id' });

    return { error: error?.message ?? null };
  },

  async removeFavorite(userId: string, courseId: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', userId)
      .eq('course_id', courseId);

    return { error: error?.message ?? null };
  },
};
