import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/app/providers/AuthProvider';
import { profileService } from '@/services/profileService';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('id');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState('15');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setPreferredLanguage(profile.preferred_language);
      setDailyGoalMinutes(String(profile.daily_goal_minutes));
    }
  }, [profile]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setMessage(null);
    setError(null);
    setSaving(true);

    const { error: updateErr } = await profileService.updateProfile(user.id, {
      display_name: displayName.trim(),
      preferred_language: preferredLanguage,
      daily_goal_minutes: Math.max(5, Number(dailyGoalMinutes) || 15),
    });

    setSaving(false);
    if (updateErr) {
      setError(updateErr);
      return;
    }

    await refreshProfile();
    setMessage('Profil berhasil diperbarui.');
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profil Pengguna</h1>
        <p className="mt-1 text-sm text-muted">Atur nama tampilan, bahasa, dan target belajar harian.</p>
      </div>

      <Card>
        {message && (
          <div className="mb-4 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" value={user?.email ?? ''} disabled />
          <Input
            label="Nama Tampilan"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nama Anda"
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pref-lang" className="text-sm font-medium text-foreground">
              Bahasa Antarmuka
            </label>
            <select
              id="pref-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="id">Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
          <Input
            label="Target Belajar Harian (menit)"
            type="number"
            min={5}
            value={dailyGoalMinutes}
            onChange={(e) => setDailyGoalMinutes(e.target.value)}
          />
          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
