import { FormEvent, useEffect, useState } from 'react';
import { Archive, RotateCcw } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { categorySchema, toSlug } from '@/lib/validation/catalog';
import { categoryService } from '@/services/categoryService';
import { Category } from '@/types/database';

export function CategoryManagerPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isFeatured, setIsFeatured] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadCategories() {
    setLoading(true);
    const res = await categoryService.getCategories(true);
    setCategories(res.data);
    setError(res.error);
    setLoading(false);
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setParentId('');
    setSortOrder('0');
    setIsFeatured(false);
    setFormError(null);
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setParentId(cat.parent_id ?? '');
    setSortOrder(String(cat.sort_order));
    setIsFeatured(cat.is_featured);
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = categorySchema.safeParse({
      name,
      slug: slug || toSlug(name),
      description,
      parent_id: parentId || null,
      sort_order: Number(sortOrder) || 0,
      is_featured: isFeatured,
      is_active: true,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Data kategori tidak valid.');
      return;
    }

    setSaving(true);
    const res = editingId
      ? await categoryService.updateCategory(editingId, parsed.data)
      : await categoryService.createCategory(parsed.data);
    setSaving(false);

    if (res.error) {
      setFormError(res.error);
      return;
    }

    resetForm();
    await loadCategories();
  }

  async function handleArchive(id: string) {
    const res = await categoryService.archiveCategory(id);
    if (res.error) setError(res.error);
    else await loadCategories();
  }

  async function handleRestore(id: string) {
    const res = await categoryService.restoreCategory(id);
    if (res.error) setError(res.error);
    else await loadCategories();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Category Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Tambah, ubah, dan arsipkan kategori serta subkategori secara dinamis tanpa mengubah kode
          frontend.
        </p>
      </div>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-foreground">
          {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
        </h2>

        {formError && (
          <div className="mb-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Kategori"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(toSlug(e.target.value));
            }}
            placeholder="Contoh: Bahasa Inggris"
          />
          <Input
            label="Slug URL"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="contoh: bahasa-inggris"
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="parent-category" className="text-sm font-medium text-foreground">
              Kategori Induk (Opsional)
            </label>
            <select
              id="parent-category"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="">Tidak ada (Kategori Utama)</option>
              {categories
                .filter((c) => c.id !== editingId && !c.archived_at)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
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
              placeholder="Deskripsi singkat kategori..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Jadikan Kategori Unggulan
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}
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
      ) : categories.length === 0 ? (
        <EmptyState
          title="Belum Ada Kategori"
          description="Tambahkan kategori pertama menggunakan formulir di atas."
        />
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <Card key={cat.id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">{cat.name}</span>
                  <code className="text-xs text-muted">/explore/{cat.slug}</code>
                  {cat.is_featured && <Badge variant="primary">Unggulan</Badge>}
                  {cat.archived_at ? (
                    <Badge variant="error">Diarsipkan</Badge>
                  ) : (
                    <Badge variant="success">Aktif</Badge>
                  )}
                </div>
                {cat.description && <p className="text-sm text-muted">{cat.description}</p>}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => startEdit(cat)}>
                  Edit
                </Button>
                {cat.archived_at ? (
                  <Button variant="outline" size="sm" onClick={() => void handleRestore(cat.id)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Pulihkan
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => void handleArchive(cat.id)}>
                    <Archive className="h-3.5 w-3.5" />
                    Arsipkan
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
