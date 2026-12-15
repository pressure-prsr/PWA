import { useEffect, useState } from 'react';
import { Card } from '@/components/ui';
import { Skeleton } from '@/components/feedback';
import { AdminMetrics, adminService } from '@/services/adminService';

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void adminService.getMetrics().then((res) => {
      setMetrics(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Pengguna', value: metrics?.totalUsers ?? 0 },
    { label: 'Kategori Aktif', value: metrics?.totalCategories ?? 0 },
    { label: 'Total Kursus', value: metrics?.totalCourses ?? 0 },
    { label: 'Total Pelajaran', value: metrics?.totalLessons ?? 0 },
    { label: 'Pelanggan Premium Aktif', value: metrics?.activePremiumCount ?? 0 },
    { label: 'Menunggu Tinjauan', value: metrics?.pendingReviewsCount ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Ringkasan operasional EduPath yang bersumber langsung dari database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((item) => (
          <Card key={item.label}>
            <p className="text-xs text-muted">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{item.value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
