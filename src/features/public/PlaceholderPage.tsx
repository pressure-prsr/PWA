import { Badge, Card } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  phase: string;
}

export function PlaceholderPage({ title, description, phase }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        <Badge variant="warning">{phase}</Badge>
      </div>

      <Card className="p-0 overflow-hidden border-0 shadow-none bg-transparent">
        <EmptyState
          icon={<Construction className="h-8 w-8" />}
          title="Modul Belum Diaktifkan"
          description={`Halaman ini merupakan kerangka rute Fase 1 dan akan diimplementasikan secara penuh pada ${phase}.`}
        />
      </Card>
    </div>
  );
}
