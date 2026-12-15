import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { OfflineBanner } from '@/components/feedback/OfflineBanner';
import { offlineQueue } from '@/lib/pwa/offlineQueue';
import { registerServiceWorker } from '@/lib/pwa/registerSw';

describe('EduPath Fase 7 — PWA & Offline', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menampilkan OfflineBanner saat navigator.onLine bernilai false', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<OfflineBanner />);
    expect(
      screen.getByText('Anda sedang offline. Progres akan disinkronkan saat kembali online.'),
    ).toBeInTheDocument();
  });

  it('menyembunyikan OfflineBanner saat perangkat online', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    const { container } = render(<OfflineBanner />);
    expect(container.firstChild).toBeNull();
  });

  it('menangani offlineQueue dengan aman ketika IndexedDB tidak tersedia', async () => {
    const list = await offlineQueue.getAllQueued();
    expect(Array.isArray(list)).toBe(true);
  });

  it('mengekspor registerServiceWorker tanpa error saat dipanggil', () => {
    expect(() => registerServiceWorker()).not.toThrow();
  });
});
