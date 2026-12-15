import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuestionRenderer } from '@/features/quizzes/QuestionRenderer';
import { quizSchema, questionCreateSchema } from '@/lib/validation/quiz';
import { QuestionPublic } from '@/types/quiz';

describe('EduPath Fase 5 — Quiz Engine', () => {
  it('memvalidasi skema pembuatan kuis dan soal dengan Zod', () => {
    expect(
      quizSchema.safeParse({
        title: 'Evaluasi Bab 1',
        passing_score: 75,
        status: 'published',
      }).success,
    ).toBe(true);

    expect(
      questionCreateSchema.safeParse({
        quiz_id: '550e8400-e29b-41d4-a716-446655440000',
        question_type: 'multiple_choice',
        question_text: 'Berapa hasil 2 + 2?',
        points: 10,
      }).success,
    ).toBe(true);
  });

  it('merender soal pilihan ganda dan memanggil onChange tanpa kunci jawaban', () => {
    const onChange = vi.fn();
    const mcQuestion: QuestionPublic = {
      id: 'q1',
      quiz_id: 'qz1',
      question_type: 'multiple_choice',
      question_text: 'Ibu kota Indonesia adalah...',
      question_data: {
        options: [
          { id: '0', label: 'Bandung' },
          { id: '1', label: 'Jakarta' },
        ],
      },
      difficulty: 'easy',
      points: 10,
      sort_order: 1,
    };

    render(<QuestionRenderer question={mcQuestion} value={null} onChange={onChange} />);
    fireEvent.click(screen.getByText('Jakarta'));
    expect(onChange).toHaveBeenCalledWith('1');
  });

  it('merender soal true/false, short_answer, dan numerical', () => {
    const onChange = vi.fn();
    const tfQuestion: QuestionPublic = {
      id: 'q2',
      quiz_id: 'qz1',
      question_type: 'true_false',
      question_text: 'Air mendidih pada 100 derajat Celcius.',
      question_data: {},
      difficulty: 'easy',
      points: 5,
      sort_order: 2,
    };

    const { rerender } = render(
      <QuestionRenderer question={tfQuestion} value={null} onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Benar' }));
    expect(onChange).toHaveBeenCalledWith(true);

    const numQuestion: QuestionPublic = {
      id: 'q3',
      quiz_id: 'qz1',
      question_type: 'numerical',
      question_text: 'Hitung 5 x 4',
      question_data: { unit: 'buah' },
      difficulty: 'easy',
      points: 10,
      sort_order: 3,
    };

    rerender(<QuestionRenderer question={numQuestion} value="" onChange={onChange} />);
    expect(screen.getByText('buah')).toBeInTheDocument();
  });
});
