import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { registerSchema } from '@/lib/validation/auth';
import { authService } from '@/services/authService';

export function RegisterPage() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);
    setSuccessMessage(null);

    const parsed = registerSchema.safeParse({
      displayName,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        displayName: errs.displayName?.[0],
        email: errs.email?.[0],
        password: errs.password?.[0],
        confirmPassword: errs.confirmPassword?.[0],
      });
      return;
    }

    setSubmitting(true);
    const { error } = await authService.signUp(parsed.data);
    setSubmitting(false);

    if (error) {
      setServerError(error);
      return;
    }

    setSuccessMessage(
      'Pendaftaran berhasil. Silakan periksa kotak masuk email Anda untuk verifikasi akun.',
    );
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <Card className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Buat Akun EduPath</h1>
          <p className="mt-1 text-sm text-muted">
            Mulai perjalanan belajar terstruktur secara gratis.
          </p>
        </div>

        {serverError && (
          <div className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Nama Tampilan"
            type="text"
            placeholder="Contoh: Budi Santoso"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            error={fieldErrors.displayName}
          />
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
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            autoComplete="new-password"
          />
          <Input
            label="Konfirmasi Kata Sandi"
            type="password"
            placeholder="Ulangi kata sandi"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
          />

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Mendaftar...' : 'Daftar'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Masuk
          </Link>
        </p>
      </Card>
    </div>
  );
}
