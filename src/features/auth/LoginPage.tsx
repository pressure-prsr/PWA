import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { loginSchema } from '@/lib/validation/auth';
import { authService } from '@/services/authService';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/app/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: errs.email?.[0],
        password: errs.password?.[0],
      });
      return;
    }

    setSubmitting(true);
    const { error } = await authService.signIn(parsed.data);
    setSubmitting(false);

    if (error) {
      setServerError(error);
      return;
    }

    navigate(from, { replace: true });
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <Card className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Masuk ke EduPath</h1>
          <p className="mt-1 text-sm text-muted">
            Lanjutkan progres belajar Anda di semua perangkat.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
            Supabase belum dikonfigurasi. Isi <code>VITE_SUPABASE_URL</code> dan{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> pada file <code>.env</code> untuk mengaktifkan
            login nyata.
          </div>
        )}

        {serverError && (
          <div className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            autoComplete="email"
          />
          <Input
            label="Kata Sandi"
            type="password"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            autoComplete="current-password"
          />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Lupa kata sandi?
            </Link>
          </div>

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          Belum punya akun?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </Card>
    </div>
  );
}
