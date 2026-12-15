import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { ContentStatus, Profile } from '@/types/database';
import { ServiceResult } from './categoryService';

export interface AdminMetrics {
  totalUsers: number;
  totalCategories: number;
  totalCourses: number;
  totalLessons: number;
  activePremiumCount: number;
  pendingReviewsCount: number;
}

export interface PendingReviewItem {
  id: string;
  type: 'course' | 'lesson';
  title: string;
  status: ContentStatus;
}

export const adminService = {
  async getMetrics(): Promise<AdminMetrics> {
    const empty: AdminMetrics = {
      totalUsers: 0,
      totalCategories: 0,
      totalCourses: 0,
      totalLessons: 0,
      activePremiumCount: 0,
      pendingReviewsCount: 0,
    };

    if (!supabase || !isSupabaseConfigured) return empty;

    const [users, categories, courses, lessons, subs, pendingCourses, pendingLessons] =
      await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('categories').select('id', { count: 'exact', head: true }).is('archived_at', null),
        supabase.from('courses').select('id', { count: 'exact', head: true }),
        supabase.from('lessons').select('id', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'pending_review'),
        supabase.from('lessons').select('id', { count: 'exact', head: true }).eq('status', 'pending_review'),
      ]);

    return {
      totalUsers: users.count ?? 0,
      totalCategories: categories.count ?? 0,
      totalCourses: courses.count ?? 0,
      totalLessons: lessons.count ?? 0,
      activePremiumCount: subs.count ?? 0,
      pendingReviewsCount: (pendingCourses.count ?? 0) + (pendingLessons.count ?? 0),
    };
  },

  async getUsers(): Promise<ServiceResult<Profile[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    return { data: (data as Profile[] | null) ?? [], error: error?.message ?? null };
  },

  async setUserDisabled(
    actorId: string,
    targetUserId: string,
    isDisabled: boolean,
    reason = '',
  ): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase
      .from('profiles')
      .update({ is_disabled: isDisabled, disabled_reason: isDisabled ? reason : null })
      .eq('id', targetUserId);

    if (error) return { error: error.message };

    await supabase.from('admin_audit_logs').insert({
      actor_id: actorId,
      action: isDisabled ? 'user.disabled' : 'user.enabled',
      target_table: 'profiles',
      target_id: targetUserId,
      metadata: { reason },
    });

    return { error: null };
  },

  async getPendingReviews(): Promise<PendingReviewItem[]> {
    if (!supabase || !isSupabaseConfigured) return [];

    const [{ data: courses }, { data: lessons }] = await Promise.all([
      supabase.from('courses').select('id, title, status').eq('status', 'pending_review'),
      supabase.from('lessons').select('id, title, status').eq('status', 'pending_review'),
    ]);

    const courseItems: PendingReviewItem[] = ((courses as Array<{ id: string; title: string; status: ContentStatus }> | null) ?? []).map((c) => ({
      ...c,
      type: 'course',
    }));
    const lessonItems: PendingReviewItem[] = ((lessons as Array<{ id: string; title: string; status: ContentStatus }> | null) ?? []).map((l) => ({
      ...l,
      type: 'lesson',
    }));

    return [...courseItems, ...lessonItems];
  },

  async submitReviewDecision(
    reviewerId: string,
    item: PendingReviewItem,
    decision: 'published' | 'draft',
    notes = '',
  ): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const table = item.type === 'course' ? 'courses' : 'lessons';
    const { error } = await supabase.from(table).update({ status: decision }).eq('id', item.id);
    if (error) return { error: error.message };

    await supabase.from('content_reviews').insert({
      target_type: item.type,
      target_id: item.id,
      status: decision === 'published' ? 'approved' : 'rejected',
      reviewer_id: reviewerId,
      notes,
    });

    return { error: null };
  },
};
