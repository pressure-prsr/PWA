import { useEffect, useState } from 'react';
import { Card } from '@/components/ui';
import { EmptyState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { analyticsService, UserStatistics } from '@/services/analyticsService';

export function StatisticsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const data = await analyticsService.getUserStatistics(user.id);
      if (mounted) {
        setStats(data);
        setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Statistik Belajar</h1>
        <p className="mt-1 text-sm text-muted">
          Ringkasan waktu belajar, pelajaran selesai, dan akurasi latihan Anda.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-xs text-muted">Total Waktu Belajar</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{stats?.totalMinutes ?? 0} mnt</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Pelajaran Selesai</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{stats?.lessonsCompleted ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Kuis Selesai</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{stats?.quizzesCompleted ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Rata-rata Akurasi</p>
          <p className="mt-1 text-2xl font-bold text-primary">{stats?.averageScore ?? 0}%</p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Aktivitas Harian Terbaru</h2>
        {!stats || stats.recentActivity.length === 0 ? (
          <EmptyState
            title="Belum Ada Aktivitas Tercatat"
            description="Selesaikan pelajaran atau latihan untuk melihat riwayat aktivitas harian Anda."
          />
        ) : (
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Waktu Belajar</th>
                  <th className="px-4 py-3 font-medium">Pelajaran Selesai</th>
                  <th className="px-4 py-3 font-medium">XP</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentActivity.map((row) => (
                  <tr key={row.activity_date} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 text-foreground">{row.activity_date}</td>
                    <td className="px-4 py-3 text-foreground">{row.minutes_learned} menit</td>
                    <td className="px-4 py-3 text-foreground">{row.lessons_completed}</td>
                    <td className="px-4 py-3 text-foreground">{row.xp_earned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>
    </div>
  );
}
