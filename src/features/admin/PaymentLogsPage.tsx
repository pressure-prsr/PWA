import { useEffect, useState } from 'react';
import { Badge, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { formatCurrency } from '@/features/subscriptions/PricingPage';
import { PaymentRecord, paymentService } from '@/services/paymentService';

export function PaymentLogsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void paymentService.getAllPayments().then((res) => {
      setPayments(res.data);
      setError(res.error);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Payment Logs</h1>
        <p className="mt-1 text-sm text-muted">Riwayat transaksi pembayaran yang tercatat di server.</p>
      </div>

      {error && <ErrorState description={error} />}

      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : payments.length === 0 ? (
        <EmptyState
          title="Belum Ada Transaksi"
          description="Transaksi yang diverifikasi melalui payment webhook akan muncul di sini."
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
                  <td className="px-4 py-3 font-mono text-xs">{p.provider_reference}</td>
                  <td className="px-4 py-3">{formatCurrency(p.amount, p.currency)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>{p.status}</Badge>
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
    </div>
  );
}
