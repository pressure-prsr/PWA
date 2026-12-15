import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { ServiceResult } from './categoryService';

export interface PaymentRecord {
  id: string;
  user_id: string;
  subscription_id: string | null;
  provider_reference: string;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  paid_at: string | null;
  created_at: string;
}

export const paymentService = {
  async getMyPayments(userId: string): Promise<ServiceResult<PaymentRecord[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return {
      data: (data as PaymentRecord[] | null) ?? [],
      error: error?.message ?? null,
    };
  },

  async getAllPayments(): Promise<ServiceResult<PaymentRecord[]>> {
    if (!supabase || !isSupabaseConfigured) return { data: [], error: null };

    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    return {
      data: (data as PaymentRecord[] | null) ?? [],
      error: error?.message ?? null,
    };
  },
};
