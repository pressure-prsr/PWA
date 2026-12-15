import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { MyLearningPage } from '@/features/progress/MyLearningPage';
import { StatisticsPage } from '@/features/statistics/StatisticsPage';
import { ProfilePage } from '@/features/auth/ProfilePage';
import { SettingsPage } from '@/features/auth/SettingsPage';

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('EduPath Fase 6 — User Experience', () => {
  it('merender DashboardPage dengan target harian dan statistik dinamis (nol tanpa hardcoded dummy)', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText(/Target belajar harian:/)).toBeInTheDocument();
      expect(screen.getByText('Total Waktu Belajar')).toBeInTheDocument();
      expect(screen.getByText('0 menit')).toBeInTheDocument();
    });
  });

  it('merender MyLearningPage dengan 4 tab dan perpindahan tab berfungsi', async () => {
    renderWithProviders(<MyLearningPage />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Sedang Dipelajari' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Favorit' }));
    expect(screen.getByText('Belum Ada Kursus di Tab Ini')).toBeInTheDocument();
  });

  it('merender StatisticsPage, ProfilePage, dan SettingsPage dengan benar', async () => {
    const { unmount } = renderWithProviders(<StatisticsPage />);
    await waitFor(() => {
      expect(screen.getByText('Statistik Belajar')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Aktivitas Tercatat')).toBeInTheDocument();
    });
    unmount();

    const { unmount: unmountProfile } = renderWithProviders(<ProfilePage />);
    expect(screen.getByText('Profil Pengguna')).toBeInTheDocument();
    expect(screen.getByLabelText('Nama Tampilan')).toBeInTheDocument();
    unmountProfile();

    renderWithProviders(<SettingsPage />);
    expect(screen.getByText('Pengaturan')).toBeInTheDocument();
    expect(screen.getByText('Tema Tampilan')).toBeInTheDocument();
  });
});
