import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { quizService } from '@/services/quizService';
import { QuizAttemptResult } from '@/types/quiz';

export function QuizResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!attemptId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const res = await quizService.getAttemptResult(attemptId);
      if (!mounted) return;
      setResult(res.data);
      setError(res.error);
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [attemptId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) return <ErrorState description={error} />;

  if (!result) {
    return (
      <EmptyState
        title="Hasil Latihan Tidak Ditemukan"
        description="Data hasil latihan belum tersedia atau tidak dapat diakses."
      />
    );
  }

  const { attempt, quiz, items } = result;
  const passed = attempt.score >= quiz.passing_score;

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{quiz.title}</h1>
            <p className="text-sm text-muted">Ringkasan Hasil Latihan</p>
          </div>
          <Badge variant={passed ? 'success' : 'warning'}>
            {passed ? 'Lulus' : 'Perlu Latihan Lagi'}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-border pt-4 text-center">
          <div>
            <p className="text-xs text-muted">Nilai</p>
            <p className="text-2xl font-bold text-primary">{attempt.score}%</p>
          </div>
          <div>
            <p className="text-xs text-muted">Benar</p>
            <p className="text-2xl font-bold text-foreground">
              {attempt.correct_count}/{attempt.total_count}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Waktu</p>
            <p className="text-2xl font-bold text-foreground">{attempt.duration_seconds} dtk</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link to={`/app/quiz/${quiz.id}`}>
            <Button variant="secondary">
              <RotateCcw className="h-4 w-4" />
              Ulangi Latihan
            </Button>
          </Link>
          <Link to="/explore">
            <Button>Lanjutkan Belajar</Button>
          </Link>
        </div>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Pembahasan Soal</h2>
        {items.map((item, idx) => (
          <Card key={item.question_id} className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-foreground">
                {idx + 1}. {item.question_text}
              </p>
              {item.is_correct ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-error" />
              )}
            </div>
            <p className="text-xs text-muted">
              Jawaban Anda: <code>{JSON.stringify(item.submitted_answer)}</code>
            </p>
            {item.explanation && (
              <div className="rounded-lg border border-border bg-background p-3 text-sm text-foreground">
                <span className="font-medium">Pembahasan: </span>
                {item.explanation}
              </div>
            )}
          </Card>
        ))}
      </section>
    </div>
  );
}
