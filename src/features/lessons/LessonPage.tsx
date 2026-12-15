import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { ContentBlockRenderer } from '@/features/lessons/ContentBlockRenderer';
import { LessonContext, lessonService } from '@/services/lessonService';
import { LessonProgressRecord, progressService } from '@/services/progressService';
import { ContentBlock } from '@/types/contentBlocks';

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user } = useAuth();

  const [context, setContext] = useState<LessonContext | null>(null);
  const [progress, setProgress] = useState<LessonProgressRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!lessonId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      const res = await lessonService.getLessonById(lessonId);
      if (!mounted) return;

      if (res.error) {
        setError(res.error);
        setLoading(false);
        return;
      }

      setContext(res.data);

      if (res.data && user) {
        await progressService.markLessonInProgress(user.id, res.data.lesson.id);
        const prog = await progressService.getLessonProgress(user.id, res.data.lesson.id);
        if (mounted) setProgress(prog);
      }

      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [lessonId, user]);

  async function handleComplete() {
    if (!user || !context) return;
    setCompleting(true);
    const { error: compError } = await progressService.markLessonCompleted(
      user.id,
      context.lesson.id,
      context.lesson.estimated_minutes,
    );
    setCompleting(false);
    if (compError) {
      setError(compError);
      return;
    }
    const updated = await progressService.getLessonProgress(user.id, context.lesson.id);
    setProgress(updated);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) return <ErrorState description={error} />;

  if (!context) {
    return (
      <EmptyState
        title="Pelajaran Tidak Ditemukan"
        description="Materi yang Anda cari belum tersedia atau belum dipublikasikan."
        action={
          <Link to="/explore">
            <Button variant="secondary">Kembali ke Katalog</Button>
          </Link>
        }
      />
    );
  }

  const { lesson, chapterTitle, prevLessonId, nextLessonId } = context;
  const isCompleted = progress?.status === 'completed';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">{chapterTitle}</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">{lesson.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isCompleted ? 'success' : 'primary'}>
            {isCompleted ? 'Selesai' : 'Sedang Dipelajari'}
          </Badge>
          <Badge>
            <Clock className="mr-1 h-3 w-3" />
            {lesson.estimated_minutes} menit
          </Badge>
        </div>
      </div>

      {/* Indikator Progres */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${progress?.completion_percentage ?? 50}%` }}
        />
      </div>

      <Card className="p-6 sm:p-8">
        <ContentBlockRenderer blocks={(lesson.content_json as ContentBlock[]) ?? []} />
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          {prevLessonId && (
            <Link to={`/app/lesson/${prevLessonId}`}>
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                Sebelumnya
              </Button>
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isCompleted && (
            <Button onClick={() => void handleComplete()} disabled={completing}>
              <CheckCircle2 className="h-4 w-4" />
              {completing ? 'Menyimpan...' : 'Tandai Selesai'}
            </Button>
          )}
          {nextLessonId && (
            <Link to={`/app/lesson/${nextLessonId}`}>
              <Button variant={isCompleted ? 'primary' : 'outline'}>
                Selanjutnya
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
