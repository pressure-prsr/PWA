import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Compass } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { CategoryCard } from '@/features/categories/CategoryCard';
import { CourseCard } from '@/features/courses/CourseCard';
import { categoryService } from '@/services/categoryService';
import { courseService } from '@/services/courseService';
import { Category, Course } from '@/types/database';

export function ExplorePage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [accessTier, setAccessTier] = useState<'all' | 'free' | 'premium'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'featured' | 'title'>('newest');

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) ?? null,
    [categories, categorySlug],
  );

  const subcategories = useMemo(() => {
    if (!activeCategory) {
      return categories.filter((c) => !c.parent_id);
    }
    return categories.filter((c) => c.parent_id === activeCategory.id);
  }, [categories, activeCategory]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);

      const catRes = await categoryService.getCategories();
      if (!mounted) return;
      if (catRes.error) {
        setError(catRes.error);
        setLoading(false);
        return;
      }
      setCategories(catRes.data);

      const selectedCat = categorySlug
        ? catRes.data.find((c) => c.slug === categorySlug)
        : undefined;

      const courseRes = await courseService.getCourses({
        search,
        categoryId: selectedCat?.id,
        difficulty,
        accessTier,
        sortBy,
      });

      if (!mounted) return;
      if (courseRes.error) {
        setError(courseRes.error);
      } else {
        setCourses(courseRes.data);
      }
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [categorySlug, search, difficulty, accessTier, sortBy]);

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.id] = c.name;
    }
    return map;
  }, [categories]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {activeCategory ? activeCategory.name : 'Jelajahi Katalog'}
            </h1>
            {activeCategory && <Badge variant="primary">Kategori</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">
            {activeCategory?.description ||
              'Pilih kategori dan kursus yang bersumber langsung dari database.'}
          </p>
        </div>

        {activeCategory && (
          <Link to="/explore">
            <Button variant="secondary" size="sm">
              Semua Kategori
            </Button>
          </Link>
        )}
      </div>

      {/* Filter & Pencarian */}
      <Card className="grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2 relative">
          <Input
            aria-label="Cari kursus"
            placeholder="Cari judul atau topik kursus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
        </div>

        <select
          aria-label="Filter tingkat kesulitan"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none"
        >
          <option value="all">Semua Tingkat</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Filter akses"
            value={accessTier}
            onChange={(e) => setAccessTier(e.target.value as 'all' | 'free' | 'premium')}
            className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">Semua Akses</option>
            <option value="free">Gratis</option>
            <option value="premium">Premium</option>
          </select>

          <select
            aria-label="Urutkan kursus"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'featured' | 'title')}
            className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="featured">Unggulan</option>
            <option value="title">Judul A-Z</option>
          </select>
        </div>
      </Card>

      {error && <ErrorState description={error} />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        <>
          {subcategories.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                {activeCategory ? 'Subkategori' : 'Kategori Pembelajaran'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {subcategories.map((cat) => (
                  <CategoryCard key={cat.id} category={cat} />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Daftar Kursus</h2>
            {courses.length === 0 ? (
              <EmptyState
                icon={<Compass className="h-8 w-8" />}
                title="Belum Ada Kursus Tersedia"
                description="Kursus yang diterbitkan oleh admin melalui Category & Course Manager akan otomatis tampil di sini."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    categoryName={categoryNameMap[course.category_id]}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
