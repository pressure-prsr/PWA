import { FormEvent, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { ErrorState } from '@/components/feedback';
import { ContentBlockRenderer } from '@/features/lessons/ContentBlockRenderer';
import { toSlug } from '@/lib/validation/catalog';
import { courseService } from '@/services/courseService';
import { lessonService } from '@/services/lessonService';
import { ContentBlock, ContentBlockType } from '@/types/contentBlocks';
import { Chapter, ContentStatus, Course, CourseLevel } from '@/types/database';

function createDefaultBlock(type: ContentBlockType): ContentBlock {
  const id = `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  switch (type) {
    case 'heading':
      return { id, type: 'heading', level: 2, text: 'Judul Bagian' };
    case 'paragraph':
      return { id, type: 'paragraph', text: 'Tulis penjelasan materi di sini.' };
    case 'formula':
      return { id, type: 'formula', expression: 'a^2 + b^2 = c^2', caption: '' };
    case 'code':
      return { id, type: 'code', language: 'javascript', code: 'console.log("EduPath");' };
    case 'example':
      return { id, type: 'example', title: 'Contoh Penerapan', body: 'Isi contoh...' };
    case 'note':
      return { id, type: 'note', title: 'Catatan', body: 'Isi catatan...' };
    case 'warning':
      return { id, type: 'warning', title: 'Peringatan', body: 'Isi peringatan...' };
    case 'quote':
      return { id, type: 'quote', text: 'Kutipan...', author: '' };
    case 'list':
      return { id, type: 'list', ordered: false, items: ['Poin pertama'] };
    case 'exercise':
      return { id, type: 'exercise', prompt: 'Pertanyaan latihan singkat...' };
    case 'summary':
      return { id, type: 'summary', title: 'Ringkasan', points: ['Poin ringkasan'] };
    case 'table':
      return { id, type: 'table', headers: ['Kolom 1', 'Kolom 2'], rows: [['Data 1', 'Data 2']] };
    case 'image':
      return { id, type: 'image', url: 'https://example.com/image.png', alt: 'Ilustrasi' };
    case 'video':
      return { id, type: 'video', url: 'https://example.com/video.mp4', title: 'Video' };
    case 'audio':
      return { id, type: 'audio', url: 'https://example.com/audio.mp3', title: 'Audio' };
    case 'divider':
      return { id, type: 'divider' };
  }
}

export function LessonEditorPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [levels, setLevels] = useState<CourseLevel[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  const [courseId, setCourseId] = useState('');
  const [levelId, setLevelId] = useState('');
  const [chapterId, setChapterId] = useState('');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('10');
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void courseService.getCourses({ includeUnpublished: true }).then((res) => setCourses(res.data));
  }, []);

  useEffect(() => {
    setLevelId('');
    setChapterId('');
    setChapters([]);
    if (!courseId) {
      setLevels([]);
      return;
    }
    void lessonService.getLevelsByCourse(courseId).then((res) => setLevels(res.data));
  }, [courseId]);

  useEffect(() => {
    setChapterId('');
    if (!levelId) {
      setChapters([]);
      return;
    }
    void lessonService.getChaptersByLevel(levelId).then((res) => setChapters(res.data));
  }, [levelId]);

  function addBlock(type: ContentBlockType) {
    setBlocks((prev) => [...prev, createDefaultBlock(type)]);
  }

  function removeBlock(index: number) {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function updateBlockText(index: number, field: string, value: string) {
    setBlocks((prev) =>
      prev.map((blk, i) => (i === index ? ({ ...blk, [field]: value } as ContentBlock) : blk)),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!chapterId || !title.trim()) {
      setError('Pilih bab dan isi judul pelajaran.');
      return;
    }

    setSaving(true);
    const res = await lessonService.createLesson({
      chapter_id: chapterId,
      title: title.trim(),
      slug: slug || toSlug(title),
      content_json: blocks,
      estimated_minutes: Number(estimatedMinutes) || 5,
      status,
    });
    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess(`Pelajaran "${res.data?.title}" berhasil disimpan (${status}).`);
    setTitle('');
    setSlug('');
    setBlocks([]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lesson Editor</h1>
          <p className="mt-1 text-sm text-muted">
            Susun materi lintas kategori menggunakan Content Block System.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setShowPreview((p) => !p)}>
          <Eye className="h-4 w-4" />
          {showPreview ? 'Tutup Preview' : 'Lihat Preview'}
        </Button>
      </div>

      {error && <ErrorState description={error} />}
      {success && (
        <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
          {success}
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <select
              aria-label="Pilih kursus"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">1. Pilih kursus...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Pilih level"
              value={levelId}
              onChange={(e) => setLevelId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">2. Pilih level...</option>
              {levels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Pilih bab"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">3. Pilih bab...</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Judul Pelajaran"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSlug(toSlug(e.target.value));
              }}
              placeholder="Contoh: Pengenalan Pronouns"
            />
            <Input
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Durasi (menit)"
                type="number"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="lesson-status" className="text-sm font-medium text-foreground">
                  Status
                </label>
                <select
                  id="lesson-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ContentStatus)}
                  className="h-11 rounded-lg border border-border bg-surface px-2 text-sm text-foreground"
                >
                  <option value="draft">Draft</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-sm font-medium text-foreground">Tambah Blok Konten:</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'heading',
                  'paragraph',
                  'example',
                  'note',
                  'warning',
                  'formula',
                  'code',
                  'list',
                  'summary',
                  'divider',
                ] as ContentBlockType[]
              ).map((type) => (
                <Button key={type} variant="secondary" size="sm" onClick={() => addBlock(type)}>
                  <Plus className="h-3.5 w-3.5" />
                  {type}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {blocks.map((blk, idx) => (
              <div key={blk.id} className="rounded-lg border border-border bg-background p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="primary">{blk.type}</Badge>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => moveBlock(idx, -1)}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => moveBlock(idx, 1)}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => removeBlock(idx)}>
                      <Trash2 className="h-3.5 w-3.5 text-error" />
                    </Button>
                  </div>
                </div>

                {'text' in blk && (
                  <textarea
                    value={blk.text}
                    onChange={(e) => updateBlockText(idx, 'text', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-border bg-surface p-2 text-sm text-foreground"
                  />
                )}
                {'body' in blk && (
                  <textarea
                    value={blk.body}
                    onChange={(e) => updateBlockText(idx, 'body', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-border bg-surface p-2 text-sm text-foreground"
                  />
                )}
                {'code' in blk && (
                  <textarea
                    value={blk.code}
                    onChange={(e) => updateBlockText(idx, 'code', e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-border bg-surface p-2 font-mono text-sm text-foreground"
                  />
                )}
                {'expression' in blk && (
                  <Input
                    value={blk.expression}
                    onChange={(e) => updateBlockText(idx, 'expression', e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Pelajaran'}
          </Button>
        </form>
      </Card>

      {showPreview && (
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-foreground">Preview Materi</h2>
          <ContentBlockRenderer blocks={blocks} />
        </Card>
      )}
    </div>
  );
}
