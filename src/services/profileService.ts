import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { Profile, UserRoleRecord } from '@/types/database';
import { UserRole } from '@/types/common';

export const profileService = {
  async getProfile(userId: string): Promise<Profile | null> {
    if (!supabase || !isSupabaseConfigured) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) return null;
    return data as Profile | null;
  },

  async getUserRoles(userId: string): Promise<UserRole[]> {
    if (!supabase || !isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    if (error || !data) return ['student'];
    return (data as Pick<UserRoleRecord, 'role'>[]).map((r) => r.role);
  },

  async updateProfile(
    userId: string,
    updates: Pick<Partial<Profile>, 'display_name' | 'preferred_language' | 'daily_goal_minutes'>,
  ): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    return { error: error?.message ?? null };
  },
};
