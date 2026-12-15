import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { QuizInput } from '@/lib/validation/quiz';
import { QuestionData, QuestionPublic, QuestionType, Quiz, QuizAttempt, QuizAttemptResult } from '@/types/quiz';
import { ServiceResult } from './categoryService';

export const quizService = {
  async getQuizzes(includeUnpublished = false): Promise<ServiceResult<Quiz[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    let query = supabase.from('quizzes').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) {
      query = query.eq('status', 'published');
    }

    const { data, error } = await query;
    return { data: (data as Quiz[] | null) ?? [], error: error?.message ?? null };
  },

  async getQuizWithQuestions(
    quizId: string,
  ): Promise<ServiceResult<{ quiz: Quiz; questions: QuestionPublic[] } | null>> {
    if (!supabase || !isSupabaseConfigured) return { data: null, error: null };

    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .maybeSingle();

    if (quizError || !quiz) {
      return { data: null, error: quizError?.message ?? null };
    }

    const { data: questions, error: qError } = await supabase
      .from('questions')
      .select('id, quiz_id, question_type, question_text, question_data, difficulty, points, sort_order')
      .eq('quiz_id', quizId)
      .order('sort_order', { ascending: true });

    if (qError) {
      return { data: null, error: qError.message };
    }

    return {
      data: {
        quiz: quiz as Quiz,
        questions: (questions as QuestionPublic[] | null) ?? [],
      },
      error: null,
    };
  },

  async startAttempt(userId: string, quizId: string): Promise<ServiceResult<QuizAttempt | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert({ user_id: userId, quiz_id: quizId, status: 'in_progress', score: 0 })
      .select('*')
      .single();

    return { data: (data as QuizAttempt | null) ?? null, error: error?.message ?? null };
  },

  async submitAttempt(
    attemptId: string,
    answers: Record<string, unknown>,
    durationSeconds: number,
  ): Promise<ServiceResult<{ attempt_id: string; score: number; correct_count: number; total_count: number } | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
      p_attempt_id: attemptId,
      p_answers: answers,
      p_duration_seconds: durationSeconds,
    });

    return {
      data: data as { attempt_id: string; score: number; correct_count: number; total_count: number } | null,
      error: error?.message ?? null,
    };
  },

  async getAttemptResult(attemptId: string): Promise<ServiceResult<QuizAttemptResult | null>> {
    if (!supabase || !isSupabaseConfigured) return { data: null, error: null };

    const { data, error } = await supabase.rpc('get_quiz_attempt_result', {
      p_attempt_id: attemptId,
    });

    return {
      data: (data as QuizAttemptResult | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async createQuiz(input: QuizInput): Promise<ServiceResult<Quiz | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase.from('quizzes').insert(input).select('*').single();
    return { data: (data as Quiz | null) ?? null, error: error?.message ?? null };
  },

  async createQuestionWithKey(input: {
    quiz_id: string;
    question_type: QuestionType;
    question_text: string;
    question_data: QuestionData;
    difficulty: string;
    points: number;
    sort_order: number;
    answer_key: Record<string, unknown>;
    explanation: string;
  }): Promise<ServiceResult<QuestionPublic | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data: question, error: qError } = await supabase
      .from('questions')
      .insert({
        quiz_id: input.quiz_id,
        question_type: input.question_type,
        question_text: input.question_text,
        question_data: input.question_data,
        difficulty: input.difficulty,
        points: input.points,
        sort_order: input.sort_order,
      })
      .select('id, quiz_id, question_type, question_text, question_data, difficulty, points, sort_order')
      .single();

    if (qError || !question) {
      return { data: null, error: qError?.message ?? 'Gagal menyimpan soal.' };
    }

    const { error: keyError } = await supabase.from('question_answer_keys').insert({
      question_id: (question as QuestionPublic).id,
      answer_key: input.answer_key,
      explanation: input.explanation,
    });

    if (keyError) {
      return { data: null, error: keyError.message };
    }

    return { data: question as QuestionPublic, error: null };
  },
};
