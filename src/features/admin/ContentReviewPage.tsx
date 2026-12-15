import { useEffect, useState } from 'react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { adminService, PendingReviewItem } from '@/services/adminService';

export function ContentReviewPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<PendingReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadReviews() {
    setLoading(true);
    const data = await adminService.getPendingReviews();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    void loadReviews();
  }, []);

  async function handleDecision(item: PendingReviewItem, decision: 'published' | 'draft') {
    if (!user) return;
    const { error: err } = await adminService.submitReviewDecision(user.id, item, decision);
    if (err) setError(err);
    else await loadReviews();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Content Review</h1>
        <p className="mt-1 text-sm text-muted">
          Tinjau dan setujui materi berstatus Pending Review sebelum diterbitkan.
        </p>
      </div>

      {error && <ErrorState description={error} />}

      {loading ? (
        <Skeleton className="h-36 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          title="Tidak Ada Antrean Tinjauan"
          description="Seluruh kursus dan pelajaran dengan status Pending Review akan tampil di sini."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{item.type}</Badge>
                  <span className="font-semibold text-foreground">{item.title}</span>
                </div>
                <p className="text-xs text-muted">Status saat ini: {item.status}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => void handleDecision(item, 'published')}>
                  Setujui & Terbitkan
                </Button>
                <Button variant="secondary" size="sm" onClick={() => void handleDecision(item, 'draft')}>
                  Kembalikan ke Draft
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
