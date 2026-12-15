import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { PricingPage, formatCurrency } from '@/features/subscriptions/PricingPage';
import { SubscriptionPage } from '@/features/subscriptions/SubscriptionPage';

describe('EduPath Fase 8 — Monetization', () => {
  it('memformat mata uang IDR dengan benar', () => {
    expect(formatCurrency(19000, 'IDR')).toContain('19.000');
    expect(formatCurrency(0, 'IDR')).toContain('0');
  });

  it('merender PricingPage dengan empty state ketika paket belum diisi di database', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <PricingPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Pilih Paket Belajar Anda')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Paket Aktif')).toBeInTheDocument();
    });
  });

  it('merender SubscriptionPage dengan status default Paket Free', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <SubscriptionPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Langganan & Pembayaran')).toBeInTheDocument();
      expect(screen.getByText('Paket Free')).toBeInTheDocument();
      expect(screen.getByText('Belum Ada Transaksi')).toBeInTheDocument();
    });
  });
});
