import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/ui';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <Card className="max-w-md space-y-4 text-center">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="text-2xl font-bold text-foreground">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-muted">
          Rute yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
