import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { EmptyState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { CourseCard } from '@/features/courses/CourseCard';
import { analyticsService, EnrollmentWithCourse } from '@/services/analyticsService';
import { favoritesService } from '@/services/favoritesService';
import { Course } from '@/types/database';

type TabKey = 'active' | 'not_started' | 'completed' | 'favorites';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'active', label: 'Sedang Dipelajari' },
  { key: 'not_started', label: 'Belum Dimulai' },
  { key: 'completed', label: 'Selesai' },
  { key: 'favorites', label: 'Favorit' },
];

export function MyLearningPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('active');
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [favorites, setFavorites] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const [enr, fav] = await Promise.all([
        analyticsService.getUserEnrollments(user.id),
        favoritesService.getFavoriteCourses(user.id),
      ]);
      if (!mounted) return;
      setEnrollments(enr);
      setFavorites(fav);
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [user]);

  const activeCourses = enrollments.filter((e) => e.status === 'active').map((e) => e.course);
  const completedCourses = enrollments.filter((e) => e.status === 'completed').map((e) => e.course);

  const displayedCourses =
    activeTab === 'active'
      ? activeCourses
      : activeTab === 'completed'
        ? completedCourses
        : activeTab === 'favorites'
          ? favorites
          : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pembelajaran Saya</h1>
        <p className="mt-1 text-sm text-muted">
          Pantau kursus yang sedang diikuti, selesai, dan daftar favorit Anda.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            variant={activeTab === tab.key ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : displayedCourses.length === 0 ? (
        <EmptyState
          title="Belum Ada Kursus di Tab Ini"
          description="Jelajahi katalog untuk mulai belajar atau menandai kursus favorit."
          action={
            <Link to="/explore">
              <Button variant="secondary">Jelajahi Katalog</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
