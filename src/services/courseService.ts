import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { CourseInput } from '@/lib/validation/catalog';
import { Chapter, Course, CourseLevel } from '@/types/database';
import { ServiceResult } from './categoryService';

export interface CourseFilters {
  search?: string;
  categoryId?: string;
  difficulty?: string;
  accessTier?: 'all' | 'free' | 'premium';
  sortBy?: 'newest' | 'featured' | 'title';
  includeUnpublished?: boolean;
}

export interface CourseDetail extends Course {
  levels: Array<CourseLevel & { chapters: Chapter[] }>;
}

export const courseService = {
  async getCourses(filters: CourseFilters = {}): Promise<ServiceResult<Course[]>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: [], error: null };
    }

    let query = supabase.from('courses').select('*');

    if (!filters.includeUnpublished) {
      query = query.eq('status', 'published');
    }

    if (filters.categoryId) {
      query = query.eq('category_id', filters.categoryId);
    }

    if (filters.difficulty && filters.difficulty !== 'all') {
      query = query.eq('difficulty', filters.difficulty);
    }

    if (filters.accessTier && filters.accessTier !== 'all') {
      query = query.eq('access_tier', filters.accessTier);
    }

    if (filters.search?.trim()) {
      const q = filters.search.trim();
      query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
    }

    if (filters.sortBy === 'featured') {
      query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
    } else if (filters.sortBy === 'title') {
      query = query.order('title', { ascending: true });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;
    return {
      data: (data as Course[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async getCourseBySlug(slug: string): Promise<ServiceResult<CourseDetail | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: null };
    }

    const { data: course, error } = await supabase
      .from('courses')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !course) {
      return { data: null, error: error?.message ?? null };
    }

    const { data: levels } = await supabase
      .from('course_levels')
      .select('*')
      .eq('course_id', course.id)
      .order('sort_order', { ascending: true });

    const levelRows = (levels as CourseLevel[] | null) ?? [];
    const levelIds = levelRows.map((l) => l.id);

    let chaptersByLevel: Record<string, Chapter[]> = {};
    if (levelIds.length > 0) {
      const { data: chapters } = await supabase
        .from('chapters')
        .select('*')
        .in('level_id', levelIds)
        .order('sort_order', { ascending: true });

      for (const ch of (chapters as Chapter[] | null) ?? []) {
        if (!chaptersByLevel[ch.level_id]) {
          chaptersByLevel[ch.level_id] = [];
        }
        chaptersByLevel[ch.level_id].push(ch);
      }
    }

    const detail: CourseDetail = {
      ...(course as Course),
      levels: levelRows.map((lvl) => ({
        ...lvl,
        chapters: chaptersByLevel[lvl.id] ?? [],
      })),
    };

    return { data: detail, error: null };
  },

  async getCoursesByCategory(categoryId: string): Promise<ServiceResult<Course[]>> {
    return this.getCourses({ categoryId });
  },

  async createCourse(input: CourseInput): Promise<ServiceResult<Course | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase.from('courses').insert(input).select('*').single();
    return {
      data: (data as Course | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async updateCourse(
    id: string,
    input: Partial<CourseInput>,
  ): Promise<ServiceResult<Course | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('courses')
      .update(input)
      .eq('id', id)
      .select('*')
      .single();

    return {
      data: (data as Course | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async publishCourse(id: string): Promise<{ error: string | null }> {
    const { error } = await this.updateCourse(id, { status: 'published' });
    return { error };
  },

  async archiveCourse(id: string): Promise<{ error: string | null }> {
    const { error } = await this.updateCourse(id, { status: 'archived' });
    return { error };
  },
};
