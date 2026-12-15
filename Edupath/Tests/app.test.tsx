import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, it, expect, beforeEach } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { routeConfig } from '@/app/router';
import { Button, Input, Badge } from '@/components/ui';
import { loginSchema, registerSchema } from '@/lib/validation/auth';

function renderWithRoute(initialEntry: string) {
  const memoryRouter = createMemoryRouter(routeConfig, {
    initialEntries: [initialEntry],
  });
  return render(
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={memoryRouter} />
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('EduPath Fase 1 & 2 — Foundation & Auth', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    window.localStorage.clear();
  });

  it('menampilkan halaman utama publik dengan tagline dan CTA', async () => {
    renderWithRoute('/');
    expect(screen.getByText('Learn More. Grow Every Day.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jelajahi Katalog' })).toBeInTheDocument();
  });

  it('mendukung pergantian tema light/dark mode', () => {
    renderWithRoute('/');
    const toggle = screen.getByRole('button', { name: 'Aktifkan mode gelap' });
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('mengarahkan pengguna yang belum login dari /app/dashboard ke /login', async () => {
    renderWithRoute('/app/dashboard');
    await waitFor(() => {
      expect(screen.getByText('Masuk ke EduPath')).toBeInTheDocument();
    });
  });

  it('mengarahkan pengguna yang belum login dari /admin ke /login', async () => {
    renderWithRoute('/admin');
    await waitFor(() => {
      expect(screen.getByText('Masuk ke EduPath')).toBeInTheDocument();
    });
  });

  it('menampilkan validasi error pada form login jika input tidak valid', async () => {
    renderWithRoute('/login');
    const buttons = screen.getAllByRole('button', { name: 'Masuk' });
    const submitBtn = buttons[buttons.length - 1];
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Format email tidak valid.')).toBeInTheDocument();
      expect(screen.getByText('Kata sandi minimal 6 karakter.')).toBeInTheDocument();
    });
  });

  it('memvalidasi skema login dan register dengan Zod', () => {
    expect(loginSchema.safeParse({ email: 'user@edupath.id', password: 'secret123' }).success).toBe(
      true,
    );
    expect(
      registerSchema.safeParse({
        displayName: 'Budi',
        email: 'budi@edupath.id',
        password: 'password123',
        confirmPassword: 'beda',
      }).success,
    ).toBe(false);
  });

  it('menampilkan halaman 404 untuk rute yang tidak ditemukan', () => {
    renderWithRoute('/halaman-tidak-ada');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Halaman Tidak Ditemukan')).toBeInTheDocument();
  });

  it('merender komponen UI dasar dengan benar', () => {
    render(
      <div>
        <Button>Simpan</Button>
        <Input label="Email" error="Email wajib diisi" />
        <Badge variant="success">Aktif</Badge>
      </div>,
    );
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('Email wajib diisi')).toBeInTheDocument();
    expect(screen.getByText('Aktif')).toBeInTheDocument();
  });
});
