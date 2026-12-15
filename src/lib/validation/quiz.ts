import { z } from 'zod';

export const quizSchema = z.object({
  title: z.string().trim().min(3, 'Judul kuis minimal 3 karakter.').max(120),
  description: z.string().trim().max(500).default(''),
  lesson_id: z.string().uuid().nullable().optional(),
  chapter_id: z.string().uuid().nullable().optional(),
  course_id: z.string().uuid().nullable().optional(),
  passing_score: z.coerce.number().int().min(0).max(100).default(70),
  access_tier: z.enum(['free', 'premium']).default('free'),
  status: z.enum(['draft', 'pending_review', 'approved', 'published', 'archived']).default('draft'),
});

export const questionCreateSchema = z.object({
  quiz_id: z.string().uuid('Pilih kuis yang valid.'),
  question_type: z.enum([
    'multiple_choice',
    'true_false',
    'short_answer',
    'fill_in_blank',
    'matching',
    'ordering',
    'sentence_building',
    'numerical',
    'listening',
    'image_selection',
    'flashcard',
    'code_exercise',
  ]),
  question_text: z.string().trim().min(3, 'Pertanyaan minimal 3 karakter.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  points: z.coerce.number().int().min(1).default(10),
  sort_order: z.coerce.number().int().min(0).default(0),
  explanation: z.string().trim().default(''),
});

export type QuizInput = z.infer<typeof quizSchema>;
export type QuestionCreateInput = z.infer<typeof questionCreateSchema>;
