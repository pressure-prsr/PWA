import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { forgotPasswordSchema } from '@/lib/validation/auth';
import { authService } from '@/services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFieldError(undefined);
    setServerError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.flatten().fieldErrors.email?.[0]);
      return;
    }

    setSubmitting(true);
    const { error } = await authService.resetPassword(parsed.data.email);
    setSubmitting(false);

    if (error) {
      setServerError(error);
      return;
    }

    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <Card className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reset Kata Sandi</h1>
          <p className="mt-1 text-sm text-muted">
            Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi.
          </p>
        </div>

        {serverError && (
          <div className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {serverError}
          </div>
        )}

        {sent ? (
          <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
            Tautan reset kata sandi telah dikirim jika email tersebut terdaftar.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError}
            />
            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Tautan Reset'}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-muted">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Kembali ke halaman masuk
          </Link>
        </p>
      </Card>
    </div>
  );
}
