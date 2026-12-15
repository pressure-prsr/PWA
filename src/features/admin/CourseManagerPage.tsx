import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { courseSchema, toSlug } from '@/lib/validation/catalog';
import { categoryService } from '@/services/categoryService';
import { courseService } from '@/services/courseService';
import { AccessTier, Category, ContentStatus, Course } from '@/types/database';

export function CourseManagerPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [accessTier, setAccessTier] = useState<AccessTier>('free');
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [estimatedMinutes, setEstimatedMinutes] = useState('30');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    const [catRes, courseRes] = await Promise.all([
      categoryService.getCategories(true),
      courseService.getCourses({ includeUnpublished: true }),
    ]);

    setCategories(catRes.data);
    setCourses(courseRes.data);
    setError(catRes.error || courseRes.error);
    setLoading(false);
  }

  useEffect(() => {
    void loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategoryId('');
    setDescription('');
    setDifficulty('beginner');
    setAccessTier('free');
    setStatus('draft');
    setEstimatedMinutes('30');
    setFormError(null);
  }

  function startEdit(course: Course) {
    setEditingId(course.id);
    setTitle(course.title);
    setSlug(course.slug);
    setCategoryId(course.category_id);
    setDescription(course.description);
    setDifficulty(
      (course.difficulty as 'beginner' | 'intermediate' | 'advanced') || 'beginner',
    );
    setAccessTier(course.access_tier);
    setStatus(course.status);
    setEstimatedMinutes(String(course.estimated_minutes));
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = courseSchema.safeParse({
      category_id: categoryId,
      title,
      slug: slug || toSlug(title),
      description,
      difficulty,
      access_tier: accessTier,
      status,
      estimated_minutes: Number(estimatedMinutes) || 0,
      language: 'id',
      target_audience: 'Umum',
      is_featured: false,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Data kursus tidak valid.');
      return;
    }

    setSaving(true);
    const res = editingId
      ? await courseService.updateCourse(editingId, parsed.data)
      : await courseService.createCourse(parsed.data);
    setSaving(false);

    if (res.error) {
      setFormError(res.error);
      return;
    }

    resetForm();
    await loadData();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Course Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Buat, edit, dan publikasikan kursus berdasarkan kategori dinamis.
        </p>
      </div>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-foreground">
          {editingId ? 'Edit Kursus' : 'Tambah Kursus Baru'}
        </h2>

        {formError && (
          <div className="mb-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Judul Kursus"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!editingId) setSlug(toSlug(e.target.value));
            }}
            placeholder="Contoh: English Fundamentals"
          />
          <Input
            label="Slug URL"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="contoh: english-fundamentals"
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-category" className="text-sm font-medium text-foreground">
              Kategori
            </label>
            <select
              id="course-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">Pilih kategori...</option>
              {categories
                .filter((c) => !c.archived_at)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-difficulty" className="text-sm font-medium text-foreground">
              Tingkat Kesulitan
            </label>
            <select
              id="course-difficulty"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'beginner' | 'intermediate' | 'advanced')
              }
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-tier" className="text-sm font-medium text-foreground">
              Hak Akses
            </label>
            <select
              id="course-tier"
              value={accessTier}
              onChange={(e) => setAccessTier(e.target.value as AccessTier)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="free">Gratis</option>
              <option value="premium">Premium</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-status" className="text-sm font-medium text-foreground">
              Status Publikasi
            </label>
            <select
              id="course-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <Input
            label="Estimasi Durasi (menit)"
            type="number"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />

          <div className="sm:col-span-2">
            <Input
              label="Deskripsi"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan materi kursus..."
            />
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Kursus'}
            </Button>
            {editingId && (
              <Button variant="secondary" onClick={resetForm}>
                Batal
              </Button>
            )}
          </div>
        </form>
      </Card>

      {error && <ErrorState description={error} />}

      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Belum Ada Kursus"
          description="Buat kategori terlebih dahulu, lalu tambahkan kursus melalui formulir di atas."
        />
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">{course.title}</span>
                  <Badge variant={course.status === 'published' ? 'success' : 'warning'}>
                    {course.status}
                  </Badge>
                  <Badge variant={course.access_tier === 'premium' ? 'warning' : 'default'}>
                    {course.access_tier}
                  </Badge>
                </div>
                <code className="text-xs text-muted">/courses/{course.slug}</code>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => startEdit(course)}>
                  Edit
                </Button>
                {course.status !== 'published' && (
                  <Button
                    size="sm"
                    onClick={() => void courseService.publishCourse(course.id).then(loadData)}
                  >
                    Publikasikan
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
