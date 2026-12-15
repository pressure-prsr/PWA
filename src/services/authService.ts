import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { LoginInput, RegisterInput } from '@/lib/validation/auth';

export interface AuthActionResult<T = void> {
  data?: T;
  error: string | null;
}

function getClient() {
  if (!supabase || !isSupabaseConfigured) {
    return null;
  }
  return supabase;
}

export const authService = {
  async getSession(): Promise<AuthActionResult<Session | null>> {
    const client = getClient();
    if (!client) return { data: null, error: null };

    const { data, error } = await client.auth.getSession();
    return { data: data.session, error: error?.message ?? null };
  },

  async signIn(input: LoginInput): Promise<AuthActionResult<User | null>> {
    const client = getClient();
    if (!client) {
      return { error: 'Konfigurasi Supabase belum diisi pada file .env.' };
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    return { data: data.user, error: error?.message ?? null };
  },

  async signUp(input: RegisterInput): Promise<AuthActionResult<User | null>> {
    const client = getClient();
    if (!client) {
      return { error: 'Konfigurasi Supabase belum diisi pada file .env.' };
    }

    const { data, error } = await client.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          display_name: input.displayName,
        },
      },
    });

    return { data: data.user, error: error?.message ?? null };
  },

  async resetPassword(email: string): Promise<AuthActionResult> {
    const client = getClient();
    if (!client) {
      return { error: 'Konfigurasi Supabase belum diisi pada file .env.' };
    }

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    return { error: error?.message ?? null };
  },

  async signOut(): Promise<AuthActionResult> {
    const client = getClient();
    if (!client) return { error: null };

    const { error } = await client.auth.signOut();
    return { error: error?.message ?? null };
  },
};
