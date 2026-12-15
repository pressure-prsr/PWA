import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState } from '@/components/feedback';
import { courseService } from '@/services/courseService';
import { lessonService } from '@/services/lessonService';
import { Chapter, Course, CourseLevel } from '@/types/database';

export function ChapterManagerPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [levels, setLevels] = useState<CourseLevel[]>([]);
  const [selectedLevelId, setSelectedLevelId] = useState('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void courseService.getCourses({ includeUnpublished: true }).then((res) => setCourses(res.data));
  }, []);

  useEffect(() => {
    setSelectedLevelId('');
    setChapters([]);
    if (!selectedCourseId) {
      setLevels([]);
      return;
    }
    void lessonService.getLevelsByCourse(selectedCourseId).then((res) => setLevels(res.data));
  }, [selectedCourseId]);

  useEffect(() => {
    if (!selectedLevelId) {
      setChapters([]);
      return;
    }
    void lessonService.getChaptersByLevel(selectedLevelId).then((res) => setChapters(res.data));
  }, [selectedLevelId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedLevelId || !title.trim()) {
      setError('Pilih level dan isi judul bab.');
      return;
    }
    setError(null);
    setSaving(true);
    const res = await lessonService.createChapter({
      level_id: selectedLevelId,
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
    const updated = await lessonService.getChaptersByLevel(selectedLevelId);
    setChapters(updated.data);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Chapter Manager</h1>
        <p className="mt-1 text-sm text-muted">Kelola bab pembelajaran pada setiap level kursus.</p>
      </div>

      {error && <ErrorState description={error} />}

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ch-course" className="text-sm font-medium text-foreground">
              Kursus
            </label>
            <select
              id="ch-course"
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ch-level" className="text-sm font-medium text-foreground">
              Level
            </label>
            <select
              id="ch-level"
              value={selectedLevelId}
              onChange={(e) => setSelectedLevelId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">Pilih level...</option>
              {levels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Judul Bab"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Bab 1 - Alphabet"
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
              placeholder="Tujuan pembelajaran bab..."
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving || !selectedLevelId}>
              {saving ? 'Menyimpan...' : 'Tambah Bab'}
            </Button>
          </div>
        </form>
      </Card>

      {selectedLevelId && chapters.length === 0 ? (
        <EmptyState title="Belum Ada Bab" description="Tambahkan bab pertama untuk level ini." />
      ) : (
        <div className="space-y-2">
          {chapters.map((ch) => (
            <Card key={ch.id}>
              <p className="font-semibold text-foreground">
                {ch.sort_order}. {ch.title}
              </p>
              {ch.description && <p className="text-sm text-muted">{ch.description}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
