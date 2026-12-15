import { AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui';

interface ErrorStateProps {
  title?: string;
  description: string;
  action?: React.ReactNode;
}

export function ErrorState({
  title = 'Terjadi Kesalahan',
  description,
  action,
}: ErrorStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center border-error/30 py-10 text-center">
      <AlertCircle className="mb-3 h-8 w-8 text-error" />
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
