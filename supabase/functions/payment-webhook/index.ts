// Supabase Edge Function: Payment Webhook Verification (Fase 8)
// Deploy with: supabase functions deploy payment-webhook
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface WebhookPayload {
  provider: string;
  event_id: string;
  event_type: 'payment.paid' | 'payment.failed' | 'subscription.cancelled';
  provider_reference: string;
  user_id: string;
  plan_id: string;
  amount: number;
  currency?: string;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const webhookSecret = Deno.env.get('PAYMENT_WEBHOOK_SECRET');
  const signature = req.headers.get('x-webhook-signature');

  if (!webhookSecret || signature !== webhookSecret) {
    return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  const payload = (await req.json()) as WebhookPayload;

  // Idempotency check using unique constraint (provider, event_id)
  const { error: eventErr } = await adminClient.from('payment_webhook_events').insert({
    provider: payload.provider,
    event_id: payload.event_id,
    event_type: payload.event_type,
    status: 'processed',
  });

  if (eventErr) {
    return new Response(JSON.stringify({ status: 'duplicate_or_ignored' }), { status: 200 });
  }

  if (payload.event_type === 'payment.paid') {
    const { data: plan } = await adminClient
      .from('subscription_plans')
      .select('duration_days')
      .eq('id', payload.plan_id)
      .single();

    const durationDays = (plan as { duration_days?: number } | null)?.duration_days ?? 30;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

    const { data: sub } = await adminClient
      .from('subscriptions')
      .insert({
        user_id: payload.user_id,
        plan_id: payload.plan_id,
        provider: payload.provider,
        status: 'active',
        starts_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      })
      .select('id')
      .single();

    await adminClient.from('payments').upsert(
      {
        user_id: payload.user_id,
        subscription_id: (sub as { id?: string } | null)?.id ?? null,
        provider_reference: payload.provider_reference,
        amount: payload.amount,
        currency: payload.currency ?? 'IDR',
        status: 'paid',
        paid_at: now.toISOString(),
      },
      { onConflict: 'provider_reference' },
    );
  }

  return new Response(JSON.stringify({ status: 'ok' }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
