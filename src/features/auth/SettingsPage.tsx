import { Badge, Button, Card } from '@/components/ui';
import { ThemeToggle } from '@/components/navigation';
import { useAuth } from '@/app/providers/AuthProvider';

export function SettingsPage() {
  const { user, roles, signOut } = useAuth();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pengaturan</h1>
        <p className="mt-1 text-sm text-muted">Preferensi tampilan dan informasi akun EduPath.</p>
      </div>

      <Card className="flex items-center justify-between">
        <div>
          <p className="font-medium text-foreground">Tema Tampilan</p>
          <p className="text-sm text-muted">Ubah antara mode terang dan mode gelap.</p>
        </div>
        <ThemeToggle />
      </Card>

      <Card className="space-y-3">
        <p className="font-medium text-foreground">Informasi Akun</p>
        <p className="text-sm text-muted">Email: {user?.email ?? '-'}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Peran:</span>
          {roles.map((r) => (
            <Badge key={r} variant="primary">
              {r}
            </Badge>
          ))}
        </div>
        <div className="pt-2">
          <Button variant="danger" size="sm" onClick={() => void signOut()}>
            Keluar dari Akun
          </Button>
        </div>
      </Card>
    </div>
  );
}
