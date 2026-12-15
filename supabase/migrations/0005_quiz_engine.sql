-- EduPath Migration 0005: Universal Quiz Engine & Server-Side Answer Grading (Fase 5)

CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  time_limit_seconds INTEGER CHECK (time_limit_seconds IS NULL OR time_limit_seconds > 0),
  passing_score INTEGER NOT NULL DEFAULT 70 CHECK (passing_score >= 0 AND passing_score <= 100),
  access_tier public.access_tier NOT NULL DEFAULT 'free',
  status public.content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL CHECK (
    question_type IN (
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
      'code_exercise'
    )
  ),
  question_text TEXT NOT NULL,
  question_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  difficulty TEXT NOT NULL DEFAULT 'medium',
  points INTEGER NOT NULL DEFAULT 10 CHECK (points > 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Separate table for answer keys & explanations so students CANNOT read keys before submitting
CREATE TABLE IF NOT EXISTS public.question_answer_keys (
  question_id UUID PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  answer_key JSONB NOT NULL,
  explanation TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.quiz_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  submitted_answer JSONB NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT false,
  awarded_points INTEGER NOT NULL DEFAULT 0,
  UNIQUE (attempt_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_questions_quiz_sort ON public.questions(quiz_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON public.quiz_attempts(user_id, quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_responses_attempt ON public.quiz_responses(attempt_id);

-- RLS Policies
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quizzes_select_public"
  ON public.quizzes FOR SELECT
  USING (status = 'published' OR public.is_staff(auth.uid()));

CREATE POLICY "quizzes_manage_staff"
  ON public.quizzes FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

CREATE POLICY "questions_select_public"
  ON public.questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND q.status = 'published'
    )
    OR public.is_staff(auth.uid())
  );

CREATE POLICY "questions_manage_staff"
  ON public.questions FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- STRICT: Only staff can read or modify answer keys directly
CREATE POLICY "question_answer_keys_staff_only"
  ON public.question_answer_keys FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- Attempts: user can read and insert their own attempts; score updates happen via RPC
CREATE POLICY "quiz_attempts_select_own"
  ON public.quiz_attempts FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff(auth.uid()));

CREATE POLICY "quiz_attempts_insert_own"
  ON public.quiz_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id AND status = 'in_progress' AND score = 0);

CREATE POLICY "quiz_responses_select_own"
  ON public.quiz_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts a
      WHERE a.id = attempt_id AND a.user_id = auth.uid()
    )
    OR public.is_staff(auth.uid())
  );

-- Server-side answer evaluation RPC
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_attempt_id UUID,
  p_answers JSONB,
  p_duration_seconds INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.quiz_attempts%ROWTYPE;
  v_q RECORD;
  v_submitted JSONB;
  v_is_correct BOOLEAN;
  v_points INTEGER;
  v_correct_count INTEGER := 0;
  v_total_count INTEGER := 0;
  v_earned_points INTEGER := 0;
  v_max_points INTEGER := 0;
  v_score INTEGER := 0;
  v_expected_num NUMERIC;
  v_actual_num NUMERIC;
  v_tolerance NUMERIC;
BEGIN
  SELECT * INTO v_attempt
  FROM public.quiz_attempts
  WHERE id = p_attempt_id;

  IF NOT FOUND OR v_attempt.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized or attempt not found';
  END IF;

  IF v_attempt.status = 'completed' THEN
    RAISE EXCEPTION 'Attempt already completed';
  END IF;

  FOR v_q IN
    SELECT q.id, q.question_type, q.points, k.answer_key
    FROM public.questions q
    JOIN public.question_answer_keys k ON k.question_id = q.id
    WHERE q.quiz_id = v_attempt.quiz_id
    ORDER BY q.sort_order ASC
  LOOP
    v_total_count := v_total_count + 1;
    v_max_points := v_max_points + v_q.points;
    v_submitted := COALESCE(p_answers -> (v_q.id::text), 'null'::jsonb);
    v_is_correct := false;

    IF v_q.question_type IN ('multiple_choice', 'image_selection', 'listening') THEN
      v_is_correct := (v_submitted #>> '{}') = (v_q.answer_key ->> 'value');
    ELSIF v_q.question_type = 'true_false' THEN
      v_is_correct := (v_submitted::text) = (v_q.answer_key ->> 'value');
    ELSIF v_q.question_type IN ('short_answer', 'fill_in_blank') THEN
      SELECT EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(COALESCE(v_q.answer_key -> 'accepted', '[]'::jsonb)) AS acc
        WHERE lower(trim(acc)) = lower(trim(COALESCE(v_submitted #>> '{}', '')))
      ) INTO v_is_correct;
    ELSIF v_q.question_type = 'numerical' THEN
      BEGIN
        v_actual_num := (v_submitted #>> '{}')::NUMERIC;
        v_expected_num := (v_q.answer_key ->> 'value')::NUMERIC;
        v_tolerance := COALESCE((v_q.answer_key ->> 'tolerance')::NUMERIC, 0);
        v_is_correct := abs(v_actual_num - v_expected_num) <= v_tolerance;
      EXCEPTION WHEN OTHERS THEN
        v_is_correct := false;
      END;
    ELSIF v_q.question_type IN ('ordering', 'sentence_building', 'matching') THEN
      v_is_correct := v_submitted = (v_q.answer_key -> 'value');
    ELSIF v_q.question_type = 'flashcard' THEN
      v_is_correct := true;
    END IF;

    v_points := CASE WHEN v_is_correct THEN v_q.points ELSE 0 END;
    IF v_is_correct THEN
      v_correct_count := v_correct_count + 1;
    END IF;
    v_earned_points := v_earned_points + v_points;

    INSERT INTO public.quiz_responses (attempt_id, question_id, submitted_answer, is_correct, awarded_points)
    VALUES (p_attempt_id, v_q.id, v_submitted, v_is_correct, v_points)
    ON CONFLICT (attempt_id, question_id) DO UPDATE
      SET submitted_answer = EXCLUDED.submitted_answer,
          is_correct = EXCLUDED.is_correct,
          awarded_points = EXCLUDED.awarded_points;
  END LOOP;

  IF v_max_points > 0 THEN
    v_score := round((v_earned_points::NUMERIC / v_max_points::NUMERIC) * 100)::INTEGER;
  END IF;

  UPDATE public.quiz_attempts
  SET status = 'completed',
      score = v_score,
      correct_count = v_correct_count,
      total_count = v_total_count,
      duration_seconds = GREATEST(0, COALESCE(p_duration_seconds, 0)),
      completed_at = now()
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object(
    'attempt_id', p_attempt_id,
    'score', v_score,
    'correct_count', v_correct_count,
    'total_count', v_total_count
  );
END;
$$;

-- Safe RPC to fetch explanations ONLY after attempt is completed
CREATE OR REPLACE FUNCTION public.get_quiz_attempt_result(p_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.quiz_attempts%ROWTYPE;
  v_quiz public.quizzes%ROWTYPE;
  v_items JSONB;
BEGIN
  SELECT * INTO v_attempt FROM public.quiz_attempts WHERE id = p_attempt_id;
  IF NOT FOUND OR v_attempt.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized or attempt not found';
  END IF;

  IF v_attempt.status <> 'completed' THEN
    RAISE EXCEPTION 'Attempt is not completed yet';
  END IF;

  SELECT * INTO v_quiz FROM public.quizzes WHERE id = v_attempt.quiz_id;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'question_id', q.id,
      'question_type', q.question_type,
      'question_text', q.question_text,
      'submitted_answer', r.submitted_answer,
      'is_correct', r.is_correct,
      'awarded_points', r.awarded_points,
      'explanation', k.explanation,
      'answer_key', k.answer_key
    ) ORDER BY q.sort_order ASC
  ), '[]'::jsonb)
  INTO v_items
  FROM public.questions q
  JOIN public.quiz_responses r ON r.question_id = q.id AND r.attempt_id = p_attempt_id
  LEFT JOIN public.question_answer_keys k ON k.question_id = q.id
  WHERE q.quiz_id = v_attempt.quiz_id;

  RETURN jsonb_build_object(
    'attempt', to_jsonb(v_attempt),
    'quiz', to_jsonb(v_quiz),
    'items', v_items
  );
END;
$$;
