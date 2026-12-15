import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { toSlug } from '@/lib/validation/catalog';
import { formatCurrency } from '@/features/subscriptions/PricingPage';
import { SubscriptionPlan, subscriptionService } from '@/services/subscriptionService';

export function SubscriptionManagerPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('19000');
  const [interval, setInterval] = useState<'free' | 'monthly' | 'yearly'>('monthly');
  const [durationDays, setDurationDays] = useState('30');
  const [featuresText, setFeaturesText] = useState('Akses kursus premium\nLatihan lengkap\nMateri offline');
  const [saving, setSaving] = useState(false);

  async function loadPlans() {
    setLoading(true);
    const res = await subscriptionService.getAllPlans();
    setPlans(res.data);
    setError(res.error);
    setLoading(false);
  }

  useEffect(() => {
    void loadPlans();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama paket wajib diisi.');
      return;
    }
    setError(null);
    setSaving(true);
    const res = await subscriptionService.createPlan({
      name: name.trim(),
      slug: toSlug(name),
      price: Number(price) || 0,
      currency: 'IDR',
      billing_interval: interval,
      duration_days: Number(durationDays) || 30,
      features_json: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      is_active: true,
    });
    setSaving(false);
    if (res.error) setError(res.error);
    else {
      setName('');
      await loadPlans();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Subscription Manager</h1>
        <p className="mt-1 text-sm text-muted">
          Atur paket langganan, harga, dan daftar fitur langsung dari database.
        </p>
      </div>

      {error && <ErrorState description={error} />}

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Paket"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Plus Bulanan"
          />
          <Input
            label="Harga (IDR)"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="plan-interval" className="text-sm font-medium text-foreground">
              Interval Tagihan
            </label>
            <select
              id="plan-interval"
              value={interval}
              onChange={(e) => setInterval(e.target.value as 'free' | 'monthly' | 'yearly')}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="free">Gratis</option>
              <option value="monthly">Bulanan</option>
              <option value="yearly">Tahunan</option>
            </select>
          </div>
          <Input
            label="Durasi (hari)"
            type="number"
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
          />
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Fitur Paket (1 baris = 1 poin)</label>
            <textarea
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              rows={3}
              className="rounded-lg border border-border bg-surface p-3 text-sm text-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Tambah Paket'}
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Skeleton className="h-32 w-full" />
      ) : plans.length === 0 ? (
        <EmptyState title="Belum Ada Paket" description="Tambahkan paket langganan di atas." />
      ) : (
        <div className="space-y-3">
          {plans.map((p) => (
            <Card key={p.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">{p.name}</p>
                <p className="text-xs text-muted">
                  {formatCurrency(p.price, p.currency)} • {p.duration_days} hari
                </p>
              </div>
              <Badge variant={p.is_active ? 'success' : 'default'}>
                {p.is_active ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
