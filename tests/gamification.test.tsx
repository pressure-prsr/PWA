import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { AchievementsPage } from '@/features/gamification/AchievementsPage';
import { calculateLevelProgress } from '@/services/gamificationService';

describe('EduPath Fase 10 — Gamification', () => {
  it('menghitung level dan persentase progres XP dengan benar', () => {
    expect(calculateLevelProgress(0)).toEqual({
      currentLevel: 1,
      nextLevelXp: 100,
      xpProgressPercent: 0,
    });
    expect(calculateLevelProgress(245)).toEqual({
      currentLevel: 3,
      nextLevelXp: 300,
      xpProgressPercent: 45,
    });
  });

  it('merender AchievementsPage dengan status awal 0 XP dan empty state badge', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <AchievementsPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Pencapaian & Gamifikasi')).toBeInTheDocument();
      expect(screen.getByText(/^0 XP/)).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Badge Tersedia')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Riwayat XP')).toBeInTheDocument();
    });
  });
});
