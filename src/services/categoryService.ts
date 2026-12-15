import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { CategoryInput } from '@/lib/validation/catalog';
import { Category } from '@/types/database';

export interface ServiceResult<T> {
  data: T;
  error: string | null;
}

export const categoryService = {
  async getCategories(includeInactive = false): Promise<ServiceResult<Category[]>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: [], error: null };
    }

    let query = supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (!includeInactive) {
      query = query.eq('is_active', true).is('archived_at', null);
    }

    const { data, error } = await query;
    return {
      data: (data as Category[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async getCategoryBySlug(slug: string): Promise<ServiceResult<Category | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: null };
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .is('archived_at', null)
      .maybeSingle();

    return {
      data: (data as Category | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async getSubcategories(parentId: string): Promise<ServiceResult<Category[]>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: [], error: null };
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('parent_id', parentId)
      .eq('is_active', true)
      .is('archived_at', null)
      .order('sort_order', { ascending: true });

    return {
      data: (data as Category[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async createCategory(input: CategoryInput): Promise<ServiceResult<Category | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('categories')
      .insert({
        ...input,
        parent_id: input.parent_id || null,
      })
      .select('*')
      .single();

    return {
      data: (data as Category | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async updateCategory(
    id: string,
    input: Partial<CategoryInput>,
  ): Promise<ServiceResult<Category | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('categories')
      .update(input)
      .eq('id', id)
      .select('*')
      .single();

    return {
      data: (data as Category | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async archiveCategory(id: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase
      .from('categories')
      .update({ is_active: false, archived_at: new Date().toISOString() })
      .eq('id', id);

    return { error: error?.message ?? null };
  },

  async restoreCategory(id: string): Promise<{ error: string | null }> {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { error } = await supabase
      .from('categories')
      .update({ is_active: true, archived_at: null })
      .eq('id', id);

    return { error: error?.message ?? null };
  },
};
