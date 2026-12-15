import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { EmptyState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { CourseCard } from '@/features/courses/CourseCard';
import { favoritesService } from '@/services/favoritesService';
import { Course } from '@/types/database';

export function FavoritesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadFavorites() {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = await favoritesService.getFavoriteCourses(user.id);
    setCourses(data);
    setLoading(false);
  }

  useEffect(() => {
    void loadFavorites();
  }, [user]);

  async function handleRemove(courseId: string) {
    if (!user) return;
    await favoritesService.removeFavorite(user.id, courseId);
    await loadFavorites();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Kursus Favorit</h1>
        <p className="mt-1 text-sm text-muted">Daftar kursus yang Anda simpan untuk dipelajari nanti.</p>
      </div>

      {loading ? (
        <Skeleton className="h-36 w-full" />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-8 w-8" />}
          title="Belum Ada Kursus Favorit"
          description="Simpan kursus yang menarik dari katalog agar mudah ditemukan kembali."
          action={
            <Link to="/explore">
              <Button variant="secondary">Jelajahi Katalog</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div key={course.id} className="space-y-2">
              <CourseCard course={course} />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void handleRemove(course.id)}
              >
                <Trash2 className="h-3.5 w-3.5 text-error" />
                Hapus dari Favorit
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
