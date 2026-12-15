import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState } from '@/components/feedback';
import { courseService } from '@/services/courseService';
import { lessonService } from '@/services/lessonService';
import { Course, CourseLevel } from '@/types/database';

export function LevelManagerPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [levels, setLevels] = useState<CourseLevel[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void courseService.getCourses({ includeUnpublished: true }).then((res) => {
      setCourses(res.data);
      if (res.error) setError(res.error);
    });
  }, []);

  useEffect(() => {
    if (!selectedCourseId) {
      setLevels([]);
      return;
    }
    void lessonService.getLevelsByCourse(selectedCourseId).then((res) => {
      setLevels(res.data);
      if (res.error) setError(res.error);
    });
  }, [selectedCourseId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedCourseId || !title.trim()) {
      setError('Pilih kursus dan isi nama level.');
      return;
    }
    setError(null);
    setSaving(true);
    const res = await lessonService.createLevel({
      course_id: selectedCourseId,
      title: title.trim(),
      description: description.trim(),
      sort_order: Number(sortOrder) || 1,
    });
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setTitle('');
    setDescription('');
    const updated = await lessonService.getLevelsByCourse(selectedCourseId);
    setLevels(updated.data);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Level Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Atur sistem level unik untuk setiap kursus (misalnya Dasar, Menengah, Lanjutan).
        </p>
      </div>

      {error && <ErrorState description={error} />}

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="level-course" className="text-sm font-medium text-foreground">
              Pilih Kursus
            </label>
            <select
              id="level-course"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">Pilih kursus...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Nama Level"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Beginner"
          />
          <Input
            label="Urutan"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Deskripsi"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat level..."
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving || !selectedCourseId}>
              {saving ? 'Menyimpan...' : 'Tambah Level'}
            </Button>
          </div>
        </form>
      </Card>

      {selectedCourseId && levels.length === 0 ? (
        <EmptyState title="Belum Ada Level" description="Tambahkan level pertama untuk kursus ini." />
      ) : (
        <div className="space-y-2">
          {levels.map((lvl) => (
            <Card key={lvl.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">
                  {lvl.sort_order}. {lvl.title}
                </p>
                {lvl.description && <p className="text-sm text-muted">{lvl.description}</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
