import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, Smartphone } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';

export function LandingPage() {
  return (
    <div className="space-y-12 py-4">
      <section className="mx-auto max-w-3xl space-y-5 text-center">
        <Badge variant="primary">Fase 1 — Project Foundation</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Learn More. Grow Every Day.
        </h1>
        <p className="text-base text-muted sm:text-lg">
          EduPath adalah platform pendidikan digital multi-kategori berbasis Progressive Web
          Application yang dirancang modular, mobile-first, dan mudah dikembangkan.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/explore">
            <Button size="lg">Jelajahi Katalog</Button>
          </Link>
          <Link to="/app/dashboard">
            <Button variant="secondary" size="lg">
              Buka Area Belajar
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-2">
          <Layers className="h-6 w-6 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Kurikulum Dinamis</h2>
          <p className="text-sm text-muted">
            Kategori, kursus, level, bab, dan blok materi bersumber dari database tanpa
            hardcode di frontend.
          </p>
        </Card>
        <Card className="space-y-2">
          <Smartphone className="h-6 w-6 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Mobile-First PWA</h2>
          <p className="text-sm text-muted">
            Tata letak responsif dengan navigasi bawah di mobile dan sidebar di desktop.
          </p>
        </Card>
        <Card className="space-y-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Keamanan Berlapis</h2>
          <p className="text-sm text-muted">
            Disiapkan untuk kontrol akses berbasis peran (RBAC) dan validasi backend.
          </p>
        </Card>
      </section>
    </div>
  );
}
