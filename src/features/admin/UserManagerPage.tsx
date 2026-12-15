import { useEffect, useState } from 'react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { adminService } from '@/services/adminService';
import { Profile } from '@/types/database';

export function UserManagerPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadUsers() {
    setLoading(true);
    const res = await adminService.getUsers();
    setUsers(res.data);
    setError(res.error);
    setLoading(false);
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function handleToggleDisable(target: Profile) {
    if (!user) return;
    const { error: err } = await adminService.setUserDisabled(
      user.id,
      target.id,
      !target.is_disabled,
      !target.is_disabled ? 'Dinonaktifkan oleh admin' : '',
    );
    if (err) setError(err);
    else await loadUsers();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Pantau akun pengguna dan kelola status aktivasi dengan pencatatan audit log.
        </p>
      </div>

      {error && <ErrorState description={error} />}

      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : users.length === 0 ? (
        <EmptyState
          title="Belum Ada Pengguna Terdaftar"
          description="Pengguna yang mendaftar melalui Supabase Auth akan muncul di sini."
        />
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{u.display_name || 'Tanpa Nama'}</p>
                  <Badge variant={u.is_disabled ? 'error' : 'success'}>
                    {u.is_disabled ? 'Nonaktif' : 'Aktif'}
                  </Badge>
                </div>
                <p className="text-xs text-muted">
                  Bahasa: {u.preferred_language} • Target: {u.daily_goal_minutes} mnt/hari
                </p>
              </div>
              <Button
                variant={u.is_disabled ? 'secondary' : 'danger'}
                size="sm"
                onClick={() => void handleToggleDisable(u)}
              >
                {u.is_disabled ? 'Aktifkan' : 'Nonaktifkan'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
