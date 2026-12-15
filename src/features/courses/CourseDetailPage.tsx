import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Layers } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { CourseDetail, courseService } from '@/services/courseService';

export function CourseDetailPage() {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!courseSlug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const res = await courseService.getCourseBySlug(courseSlug);
      if (!mounted) return;
      setCourse(res.data);
      setError(res.error);
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [courseSlug]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorState description={error} />;
  }

  if (!course) {
    return (
      <EmptyState
        icon={<BookOpen className="h-8 w-8" />}
        title="Kursus Tidak Ditemukan"
        description="Kursus yang Anda cari belum tersedia atau belum dipublikasikan."
        action={
          <Link to="/explore">
            <Button variant="secondary">Kembali ke Katalog</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={course.access_tier === 'premium' ? 'warning' : 'success'}>
            {course.access_tier === 'premium' ? 'Premium' : 'Gratis'}
          </Badge>
          <Badge>{course.difficulty}</Badge>
          <Badge variant="primary">{course.language.toUpperCase()}</Badge>
        </div>

        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{course.title}</h1>
        <p className="text-sm text-muted sm:text-base">{course.description}</p>

        <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            Estimasi {course.estimated_minutes} menit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-4 w-4" />
            {course.levels.length} Level
          </span>
          <span>Target: {course.target_audience}</span>
        </div>

        <div className="pt-2">
          <Link to="/app/dashboard">
            <Button size="lg">Mulai Belajar</Button>
          </Link>
        </div>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Struktur Kurikulum</h2>
        {course.levels.length === 0 ? (
          <EmptyState
            title="Kurikulum Belum Tersusun"
            description="Level dan bab untuk kursus ini akan ditambahkan pada editor kurikulum."
          />
        ) : (
          <div className="space-y-4">
            {course.levels.map((level) => (
              <Card key={level.id} className="space-y-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">{level.title}</h3>
                  {level.description && (
                    <p className="text-sm text-muted">{level.description}</p>
                  )}
                </div>
                {level.chapters.length > 0 && (
                  <ul className="space-y-2 border-t border-border pt-3">
                    {level.chapters.map((chapter, idx) => (
                      <li
                        key={chapter.id}
                        className="flex items-center justify-between text-sm text-foreground"
                      >
                        <span>
                          {idx + 1}. {chapter.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
