import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { QuestionRenderer } from '@/features/quizzes/QuestionRenderer';
import { quizService } from '@/services/quizService';
import { QuestionPublic, Quiz } from '@/types/quiz';

export function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuestionPublic[]>([]);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!quizId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const res = await quizService.getQuizWithQuestions(quizId);
      if (!mounted) return;
      if (res.error) {
        setError(res.error);
        setLoading(false);
        return;
      }
      if (!res.data) {
        setLoading(false);
        return;
      }

      setQuiz(res.data.quiz);
      setQuestions(res.data.questions);

      if (user) {
        const attemptRes = await quizService.startAttempt(user.id, res.data.quiz.id);
        if (mounted && attemptRes.data) {
          setAttemptId(attemptRes.data.id);
        }
      }
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [quizId, user]);

  async function handleSubmit() {
    if (!attemptId) {
      setError('Sesi percobaan kuis tidak tersedia.');
      return;
    }
    setSubmitting(true);
    const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
    const res = await quizService.submitAttempt(attemptId, answers, durationSeconds);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    navigate(`/app/results/${attemptId}`, { replace: true });
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) return <ErrorState description={error} />;

  if (!quiz || questions.length === 0) {
    return (
      <EmptyState
        title="Kuis Tidak Tersedia"
        description="Kuis belum dipublikasikan atau belum memiliki soal."
        action={
          <Link to="/explore">
            <Button variant="secondary">Kembali ke Katalog</Button>
          </Link>
        }
      />
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-foreground">{quiz.title}</h1>
          <p className="text-xs text-muted">
            Soal {currentIdx + 1} dari {questions.length}
          </p>
        </div>
        <span className="text-xs font-medium text-muted">
          Nilai lulus: {quiz.passing_score}%
        </span>
      </Card>

      <QuestionRenderer
        question={currentQuestion}
        value={answers[currentQuestion.id]}
        onChange={(val) => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }))}
      />

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
        >
          Sebelumnya
        </Button>

        {currentIdx < questions.length - 1 ? (
          <Button onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}>
            Berikutnya
          </Button>
        ) : (
          <Button onClick={() => void handleSubmit()} disabled={submitting}>
            {submitting ? 'Memeriksa Jawaban...' : 'Kumpulkan Jawaban'}
          </Button>
        )}
      </div>
    </div>
  );
}
