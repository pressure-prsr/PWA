import { AccessTier, ContentStatus } from './database';

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'short_answer'
  | 'fill_in_blank'
  | 'matching'
  | 'ordering'
  | 'sentence_building'
  | 'numerical'
  | 'listening'
  | 'image_selection'
  | 'flashcard'
  | 'code_exercise';

export interface Quiz {
  id: string;
  lesson_id: string | null;
  chapter_id: string | null;
  course_id: string | null;
  title: string;
  description: string;
  time_limit_seconds: number | null;
  passing_score: number;
  access_tier: AccessTier;
  status: ContentStatus;
  created_at: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  image_url?: string;
}

export interface QuestionData {
  options?: QuestionOption[];
  audio_url?: string;
  items?: string[];
  pairs?: Array<{ left: string; rightOptions?: string[] }>;
  unit?: string;
  front?: string;
  back?: string;
}

export interface QuestionPublic {
  id: string;
  quiz_id: string;
  question_type: QuestionType;
  question_text: string;
  question_data: QuestionData;
  difficulty: string;
  points: number;
  sort_order: number;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  correct_count: number;
  total_count: number;
  duration_seconds: number;
  status: 'in_progress' | 'completed';
  started_at: string;
  completed_at: string | null;
}

export interface QuizResultItem {
  question_id: string;
  question_type: QuestionType;
  question_text: string;
  submitted_answer: unknown;
  is_correct: boolean;
  awarded_points: number;
  explanation: string;
  answer_key: unknown;
}

export interface QuizAttemptResult {
  attempt: QuizAttempt;
  quiz: Quiz;
  items: QuizResultItem[];
}
