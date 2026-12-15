import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/ui';
import { EmptyState, Skeleton } from '@/components/feedback';
import { useAuth } from '@/app/providers/AuthProvider';
import { PaymentRecord, paymentService } from '@/services/paymentService';
import { subscriptionService, UserSubscription } from '@/services/subscriptionService';
import { formatCurrency } from './PricingPage';

export function SubscriptionPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const [subRes, payRes] = await Promise.all([
        subscriptionService.getMySubscription(user.id),
        paymentService.getMyPayments(user.id),
      ]);
      if (!mounted) return;
      setSubscription(subRes.data);
      setPayments(payRes.data);
      setLoading(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const isActive =
    subscription?.status === 'active' && new Date(subscription.expires_at) > new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Langganan & Pembayaran</h1>
        <p className="mt-1 text-sm text-muted">
          Status keanggotaan Anda diverifikasi langsung melalui backend.
        </p>
      </div>

      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {isActive ? subscription?.plan?.name || 'Paket Plus Aktif' : 'Paket Free'}
            </h2>
            <Badge variant={isActive ? 'success' : 'default'}>
              {isActive ? 'Aktif' : 'Gratis'}
            </Badge>
          </div>
          <p className="text-sm text-muted">
            {isActive && subscription
              ? `Berlaku hingga ${new Date(subscription.expires_at).toLocaleDateString('id-ID')}`
              : 'Upgrade ke paket Plus untuk membuka seluruh materi premium dan latihan lengkap.'}
          </p>
        </div>
        <Link to="/pricing">
          <Button variant={isActive ? 'secondary' : 'primary'}>Lihat Paket</Button>
        </Link>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Riwayat Transaksi</h2>
        {payments.length === 0 ? (
          <EmptyState
            title="Belum Ada Transaksi"
            description="Riwayat pembayaran langganan Anda akan muncul di sini."
          />
        ) : (
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Referensi</th>
                  <th className="px-4 py-3 font-medium">Nominal</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {p.provider_reference}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {formatCurrency(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(p.created_at).toLocaleDateString('id-ID')}
                    </td>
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
