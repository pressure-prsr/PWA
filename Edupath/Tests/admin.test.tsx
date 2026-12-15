import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { AdminSettingsPage } from '@/features/admin/AdminSettingsPage';
import { ContentReviewPage } from '@/features/admin/ContentReviewPage';
import { PaymentLogsPage } from '@/features/admin/PaymentLogsPage';
import { SubscriptionManagerPage } from '@/features/admin/SubscriptionManagerPage';
import { UserManagerPage } from '@/features/admin/UserManagerPage';

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );

describe('EduPath Fase 9 — Admin Panel', () => {
  it('merender AdminDashboardPage dengan metrik dasar', async () => {
    renderWithProviders(<AdminDashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Total Pengguna')).toBeInTheDocument();
      expect(screen.getByText('Menunggu Tinjauan')).toBeInTheDocument();
    });
  });

  it('merender UserManagerPage dengan empty state ketika belum ada data pengguna', async () => {
    renderWithProviders(<UserManagerPage />);

    await waitFor(() => {
      expect(screen.getByText('User Manager')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Pengguna Terdaftar')).toBeInTheDocument();
    });
  });

  it('merender SubscriptionManagerPage dengan empty state paket langganan', async () => {
    renderWithProviders(<SubscriptionManagerPage />);

    await waitFor(() => {
      expect(screen.getByText('Subscription Manager')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Paket')).toBeInTheDocument();
    });
  });

  it('merender PaymentLogsPage dengan empty state log transaksi', async () => {
    renderWithProviders(<PaymentLogsPage />);

    await waitFor(() => {
      expect(screen.getByText('Payment Logs')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Transaksi')).toBeInTheDocument();
    });
  });

  it('merender ContentReviewPage dengan empty state antrean review', async () => {
    renderWithProviders(<ContentReviewPage />);

    await waitFor(() => {
      expect(screen.getByText('Content Review')).toBeInTheDocument();
      expect(screen.getByText('Tidak Ada Antrean Tinjauan')).toBeInTheDocument();
    });
  });

  it('merender AdminSettingsPage dengan status koneksi dan versi skema', () => {
    renderWithProviders(<AdminSettingsPage />);

    expect(screen.getByText('Admin Settings')).toBeInTheDocument();
    expect(screen.getByText('Koneksi Supabase')).toBeInTheDocument();
    expect(screen.getByText('Versi Skema Content Block')).toBeInTheDocument();
  });
});
