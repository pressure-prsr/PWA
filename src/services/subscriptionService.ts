import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { ServiceResult } from './categoryService';

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  price: number;
  currency: string;
  billing_interval: 'free' | 'monthly' | 'yearly';
  duration_days: number;
  features_json: string[];
  is_active: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  provider: string;
  status: 'active' | 'expired' | 'cancelled' | 'past_due';
  starts_at: string;
  expires_at: string;
  cancelled_at: string | null;
  plan?: SubscriptionPlan;
}

export const subscriptionService = {
  async getActivePlans(): Promise<ServiceResult<SubscriptionPlan[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    return {
      data: (data as SubscriptionPlan[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async getAllPlans(): Promise<ServiceResult<SubscriptionPlan[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .order('price', { ascending: true });

    return {
      data: (data as SubscriptionPlan[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async getMySubscription(userId: string): Promise<ServiceResult<UserSubscription | null>> {
    if (!supabase || !isSupabaseConfigured) return { data: null, error: null };

    const { data, error } = await supabase
      .from('subscriptions')
      .select('*, plan:subscription_plans(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    return {
      data: (data as UserSubscription | null) ?? null,
      error: error?.message ?? null,
    };
  },

  async createPlan(
    input: Omit<SubscriptionPlan, 'id'>,
  ): Promise<ServiceResult<SubscriptionPlan | null>> {
    if (!supabase || !isSupabaseConfigured) {
      return { data: null, error: 'Konfigurasi Supabase belum diisi.' };
    }

    const { data, error } = await supabase
      .from('subscription_plans')
      .insert(input)
      .select('*')
      .single();

    return { data: (data as SubscriptionPlan | null) ?? null, error: error?.message ?? null };
  },
};
