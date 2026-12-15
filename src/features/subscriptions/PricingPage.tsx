import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { SubscriptionPlan, subscriptionService } from '@/services/subscriptionService';

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: currency || 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PricingPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const res = await subscriptionService.getActivePlans();
      if (!mounted) return;
      setPlans(res.data);
      setError(res.error);
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="primary">Paket Keanggotaan</Badge>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Pilih Paket Belajar Anda</h1>
        <p className="mt-2 text-sm text-muted">
          Daftar paket dan harga dikelola secara dinamis dari backend EduPath.
        </p>
      </div>

      {error && <ErrorState description={error} />}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : plans.length === 0 ? (
        <EmptyState
          title="Belum Ada Paket Aktif"
          description="Admin belum menambahkan paket langganan di tabel subscription_plans."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className="flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{plan.name}</h2>
                  <p className="mt-2 text-3xl font-bold text-primary">
                    {formatCurrency(plan.price, plan.currency)}
                    <span className="text-xs font-normal text-muted">
                      /{plan.billing_interval === 'yearly' ? 'tahun' : plan.billing_interval === 'monthly' ? 'bulan' : 'selamanya'}
                    </span>
                  </p>
                </div>

                <ul className="space-y-2 text-sm text-foreground">
                  {(plan.features_json ?? []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link to="/app/subscription">
                <Button fullWidth variant={plan.price > 0 ? 'primary' : 'secondary'}>
                  {plan.price > 0 ? 'Berlangganan' : 'Mulai Gratis'}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
