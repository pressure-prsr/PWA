import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Target, TrendingUp } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { CourseCard } from '@/features/courses/CourseCard';
import {
  analyticsService,
  EnrollmentWithCourse,
  UserStatistics,
} from '@/services/analyticsService';
import { courseService } from '@/services/courseService';
import { Course } from '@/types/database';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState<UserStatistics | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [recommended, setRecommended] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const [userStats, userEnrollments, catalogRes] = await Promise.all([
        user ? analyticsService.getUserStatistics(user.id) : Promise.resolve(null),
        user ? analyticsService.getUserEnrollments(user.id) : Promise.resolve([]),
        courseService.getCourses({ sortBy: 'featured' }),
      ]);

      if (!mounted) return;
      setStats(userStats);
      setEnrollments(userEnrollments);
      setRecommended(catalogRes.data.slice(0, 3));
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [user]);

  const dailyGoal = profile?.daily_goal_minutes ?? 15;
  const todayMinutes = stats?.todayMinutes ?? 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, dailyGoal)) * 100));

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Selamat datang, {profile?.display_name || user?.email || 'Pelajar'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Target belajar harian: {todayMinutes} / {dailyGoal} menit ({goalPct}%)
          </p>
          <div className="mt-3 h-2 w-full max-w-sm overflow-hidden rounded-full bg-border">
            <div className="h-full bg-primary transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>
        <Link to="/explore">
          <Button>Jelajahi Kursus</Button>
        </Link>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-primary" />
          <div>
            <p className="text-xs text-muted">Total Waktu Belajar</p>
            <p className="text-xl font-bold text-foreground">{stats?.totalMinutes ?? 0} menit</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 text-success" />
          <div>
            <p className="text-xs text-muted">Pelajaran Selesai</p>
            <p className="text-xl font-bold text-foreground">{stats?.lessonsCompleted ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-warning" />
          <div>
            <p className="text-xs text-muted">Rata-rata Nilai Kuis</p>
            <p className="text-xl font-bold text-foreground">{stats?.averageScore ?? 0}%</p>
          </div>
        </Card>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Sedang Dipelajari</h2>
          <Link to="/app/my-learning" className="text-sm font-medium text-primary hover:underline">
            Lihat Semua
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <EmptyState
            icon={<Target className="h-8 w-8" />}
            title="Belum Ada Kursus Aktif"
            description="Mulai pelajari kursus pertama Anda dari katalog untuk melacak progres di sini."
            action={
              <Link to="/explore">
                <Button variant="secondary">Cari Kursus</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.slice(0, 3).map((item) => (
              <CourseCard key={item.id} course={item.course} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-foreground">Rekomendasi Kursus</h2>
          <Badge variant="primary">Dinamis</Badge>
        </div>

        {recommended.length === 0 ? (
          <EmptyState
            title="Belum Ada Rekomendasi"
            description="Kursus yang dipublikasikan oleh admin akan tampil di bagian ini."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
