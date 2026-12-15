import { useEffect, useState } from 'react';
import { Award, Flame, Sparkles, Trophy } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { gamificationService, GamificationSummary } from '@/services/gamificationService';

export function AchievementsPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<GamificationSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const data = await gamificationService.getSummary(user?.id);
      if (active) {
        setSummary(data);
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading || !summary) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-52" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pencapaian & Gamifikasi</h1>
        <p className="mt-1 text-sm text-muted">
          Pantau XP, level belajar, streak harian, dan badge pencapaian Anda secara real-time.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Total XP & Level</span>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">
            {summary.totalXp} XP <span className="text-sm font-medium text-primary">· Lv.{summary.currentLevel}</span>
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${summary.xpProgressPercent}%` }}
            />
          </div>
          <p className="text-xs text-muted">Target level berikutnya: {summary.nextLevelXp} XP</p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Streak Belajar Saat Ini</span>
            <Flame className="h-4 w-4 text-warning" />
          </div>
          <p className="text-2xl font-bold text-foreground">{summary.currentStreak} hari</p>
          <p className="text-xs text-muted">Rekor terpanjang: {summary.longestStreak} hari</p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Badge Terkumpul</span>
            <Trophy className="h-4 w-4 text-success" />
          </div>
          <p className="text-2xl font-bold text-foreground">
            {summary.achievements.filter((a) => a.earned).length} / {summary.achievements.length}
          </p>
          <p className="text-xs text-muted">Selesaikan materi dan kuis untuk membuka badge baru.</p>
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Daftar Badge Pencapaian</h2>
        {summary.achievements.length === 0 ? (
          <EmptyState
            icon={<Award className="h-6 w-6" />}
            title="Belum Ada Badge Tersedia"
            description="Daftar badge pencapaian akan muncul di sini setelah dikonfigurasi di database."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary.achievements.map((item) => (
              <Card key={item.id} className={item.earned ? 'border-primary/40' : 'opacity-75'}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{item.name}</h3>
                    <p className="mt-1 text-xs text-muted">{item.description}</p>
                  </div>
                  <Badge variant={item.earned ? 'success' : 'default'}>
                    {item.earned ? 'Tercapai' : 'Terkunci'}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Riwayat XP Terbaru</h2>
        {summary.transactions.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="Belum Ada Riwayat XP"
            description="Selesaikan pelajaran atau kuis untuk mendapatkan XP pertama Anda."
          />
        ) : (
          <Card className="divide-y divide-border p-0">
            {summary.transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="text-foreground">{tx.reason}</span>
                <Badge variant="success">+{tx.amount} XP</Badge>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
