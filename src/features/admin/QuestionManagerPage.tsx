import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState } from '@/components/feedback';
import { questionCreateSchema, quizSchema } from '@/lib/validation/quiz';
import { quizService } from '@/services/quizService';
import { QuestionData, QuestionType, Quiz } from '@/types/quiz';

export function QuestionManagerPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');

  // Form Buat Kuis
  const [quizTitle, setQuizTitle] = useState('');
  const [passingScore, setPassingScore] = useState('70');

  // Form Buat Soal
  const [questionType, setQuestionType] = useState<QuestionType>('multiple_choice');
  const [questionText, setQuestionText] = useState('');
  const [optionsText, setOptionsText] = useState('Opsi A\nOpsi B\nOpsi C\nOpsi D');
  const [answerText, setAnswerText] = useState('0');
  const [explanation, setExplanation] = useState('');
  const [points, setPoints] = useState('10');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadQuizzes() {
    const res = await quizService.getQuizzes(true);
    setQuizzes(res.data);
    if (res.error) setError(res.error);
  }

  useEffect(() => {
    void loadQuizzes();
  }, []);

  async function handleCreateQuiz(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = quizSchema.safeParse({
      title: quizTitle,
      passing_score: Number(passingScore) || 70,
      status: 'published',
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Data kuis tidak valid.');
      return;
    }

    setSaving(true);
    const res = await quizService.createQuiz(parsed.data);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setQuizTitle('');
    setSuccess(`Kuis "${res.data?.title}" berhasil dibuat.`);
    await loadQuizzes();
  }

  async function handleCreateQuestion(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = questionCreateSchema.safeParse({
      quiz_id: selectedQuizId,
      question_type: questionType,
      question_text: questionText,
      points: Number(points) || 10,
      explanation,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Data soal tidak valid.');
      return;
    }

    const question_data: QuestionData = {};
    let answer_key: Record<string, unknown> = { value: answerText };

    if (questionType === 'multiple_choice' || questionType === 'image_selection') {
      const lines = optionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      question_data.options = lines.map((label, idx) => ({ id: String(idx), label }));
      answer_key = { value: answerText.trim() };
    } else if (questionType === 'true_false') {
      answer_key = { value: answerText.trim().toLowerCase() === 'true' };
    } else if (questionType === 'short_answer' || questionType === 'fill_in_blank') {
      answer_key = {
        accepted: answerText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    } else if (questionType === 'numerical') {
      answer_key = { value: Number(answerText), tolerance: 0 };
    }

    setSaving(true);
    const res = await quizService.createQuestionWithKey({
      ...parsed.data,
      question_data,
      answer_key,
    });
    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setQuestionText('');
    setExplanation('');
    setSuccess('Soal dan kunci jawaban (server-only) berhasil disimpan.');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Question Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola kuis, soal latihan, kunci jawaban terproteksi RLS, dan pembahasan.
        </p>
      </div>

      {error && <ErrorState description={error} />}
      {success && (
        <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
          {success}
        </div>
      )}

      <Card>
        <h2 className="mb-4 text-base font-semibold text-foreground">Buat Kuis Baru</h2>
        <form onSubmit={handleCreateQuiz} className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Judul Kuis"
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              placeholder="Contoh: Latihan Simple Present"
            />
          </div>
          <Input
            label="Nilai Lulus (%)"
            type="number"
            value={passingScore}
            onChange={(e) => setPassingScore(e.target.value)}
          />
          <div className="sm:col-span-3">
            <Button type="submit" disabled={saving}>
              Tambah Kuis
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-foreground">Tambah Soal ke Kuis</h2>
        {quizzes.length === 0 ? (
          <EmptyState
            title="Belum Ada Kuis"
            description="Buat kuis terlebih dahulu sebelum menambahkan soal."
          />
        ) : (
          <form onSubmit={handleCreateQuestion} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <select
                aria-label="Pilih kuis"
                value={selectedQuizId}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
              >
                <option value="">Pilih kuis...</option>
                {quizzes.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Tipe soal"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
              >
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True / False</option>
                <option value="short_answer">Short Answer</option>
                <option value="fill_in_blank">Fill in the Blank</option>
                <option value="numerical">Numerical Answer</option>
                <option value="flashcard">Flashcard</option>
              </select>

              <Input
                label="Poin"
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>

            <Input
              label="Pertanyaan"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Tulis pertanyaan di sini..."
            />

            {(questionType === 'multiple_choice' || questionType === 'image_selection') && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Pilihan Jawaban (1 baris = 1 opsi, indeks mulai 0)
                </label>
                <textarea
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  rows={4}
                  className="rounded-lg border border-border bg-surface p-3 text-sm text-foreground"
                />
              </div>
            )}

            <Input
              label="Kunci Jawaban (disimpan terpisah di server)"
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Indeks opsi (0), true/false, angka, atau variasi jawaban dipisah koma"
            />

            <Input
              label="Pembahasan"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Penjelasan jawaban benar..."
            />

            <div className="flex items-center justify-between">
              <Badge variant="primary">Kunci jawaban tidak dikirim ke klien</Badge>
              <Button type="submit" disabled={saving || !selectedQuizId}>
                Simpan Soal
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
