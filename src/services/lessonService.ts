import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { validateContentBlocks } from '@/lib/validation/contentBlocks';
import { CONTENT_SCHEMA_VERSION, ContentBlock } from '@/types/contentBlocks';
import { Chapter, ContentStatus, CourseLevel, Lesson } from '@/types/database';
import { ServiceResult } from './categoryService';

export interface LessonContext {
  lesson: Lesson;
  chapterTitle: string;
  prevLessonId: string | null;
  nextLessonId: string | null;
}

export interface CreateLessonInput {
  chapter_id: string;
  title: string;
  slug: string;
  description?: string;
  content_json: ContentBlock[];
  estimated_minutes?: number;
  access_tier?: 'free' | 'premium';
  status?: ContentStatus;
  sort_order?: number;
}

export const lessonService = {
  async getLevelsByCourse(courseId: string): Promise<ServiceResult<CourseLevel[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('course_levels')
      .select('*')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: true });

    return { data: (data as CourseLevel[] | null) ?? [], error: error?.message ?? null };
  },

  async createLevel(input: {
    course_id: string;
    title: string;
    description?: string;
    sort_order?: number;
  }): Promise<ServiceResult<CourseLevel | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('course_levels')
      .insert(input)
      .select('*')
      .single();

    return { data: (data as CourseLevel | null) ?? null, error: error?.message ?? null };
  },

  async getChaptersByLevel(levelId: string): Promise<ServiceResult<Chapter[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('level_id', levelId)
      .order('sort_order', { ascending: true });

    return { data: (data as Chapter[] | null) ?? [], error: error?.message ?? null };
  },

  async createChapter(input: {
    level_id: string;
    title: string;
    description?: string;
    sort_order?: number;
  }): Promise<ServiceResult<Chapter | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('chapters')
      .insert(input)
      .select('*')
      .single();

    return { data: (data as Chapter | null) ?? null, error: error?.message ?? null };
  },

  async getLessonsByChapter(
    chapterId: string,
    includeUnpublished = false,
  ): Promise<ServiceResult<Lesson[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    let query = supabase
      .from('lessons')
      .select('*')
      .eq('chapter_id', chapterId)
      .order('sort_order', { ascending: true });

    if (!includeUnpublished) {
      query = query.eq('status', 'published');
    }

    const { data, error } = await query;
    return { data: (data as Lesson[] | null) ?? [], error: error?.message ?? null };
  },

  async getLessonById(lessonId: string): Promise<ServiceResult<LessonContext | null>> {
    if (!supabase || !isSupabaseConfigured) return { data: null, error: null };

    const { data: lesson, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', lessonId)
      .maybeSingle();

    if (error || !lesson) {
      return { data: null, error: error?.message ?? null };
    }

    const typedLesson = lesson as Lesson;

    const [{ data: chapter }, { data: siblings }] = await Promise.all([
      supabase.from('chapters').select('title').eq('id', typedLesson.chapter_id).maybeSingle(),
      supabase
        .from('lessons')
        .select('id')
        .eq('chapter_id', typedLesson.chapter_id)
        .eq('status', 'published')
        .order('sort_order', { ascending: true }),
    ]);

    const siblingIds = ((siblings as Array<{ id: string }> | null) ?? []).map((s) => s.id);
    const currentIndex = siblingIds.indexOf(typedLesson.id);

    return {
      data: {
        lesson: typedLesson,
        chapterTitle: (chapter as { title?: string } | null)?.title ?? 'Bab',
        prevLessonId: currentIndex > 0 ? siblingIds[currentIndex - 1] : null,
        nextLessonId:
          currentIndex >= 0 && currentIndex < siblingIds.length - 1
            ? siblingIds[currentIndex + 1]
            : null,
      },
      error: null,
    };
  },

  async createLesson(input: CreateLessonInput): Promise<ServiceResult<Lesson | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const validation = validateContentBlocks(input.content_json);
    if (!validation.valid) {
      return { data: null, error: validation.error };
    }

    const { data, error } = await supabase
      .from('lessons')
      .insert({
        ...input,
        content_json: validation.data,
        content_schema_version: CONTENT_SCHEMA_VERSION,
      })
      .select('*')
      .single();

    return { data: (data as Lesson | null) ?? null, error: error?.message ?? null };
  },

  async updateLesson(
    id: string,
    input: Partial<CreateLessonInput>,
  ): Promise<ServiceResult<Lesson | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    if (input.content_json) {
      const validation = validateContentBlocks(input.content_json);
      if (!validation.valid) {
        return { data: null, error: validation.error };
      }
    }

    const { data, error } = await supabase
      .from('lessons')
      .update(input)
      .eq('id', id)
      .select('*')
      .single();

    return { data: (data as Lesson | null) ?? null, error: error?.message ?? null };
  },

  async publishLesson(id: string): Promise<{ error: string | null }> {
    const { error } = await this.updateLesson(id, { status: 'published' });
    return { error };
  },
};
