import { Outlet } from 'react-router-dom';
import { Sidebar, ThemeToggle } from '@/components/navigation';
import { Badge } from '@/components/ui';
import { NavItem } from '@/types/common';

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/admin' },
  { label: 'Kategori', to: '/admin/categories' },
  { label: 'Kursus', to: '/admin/courses' },
  { label: 'Level', to: '/admin/levels' },
  { label: 'Bab', to: '/admin/chapters' },
  { label: 'Pelajaran', to: '/admin/lessons' },
  { label: 'Soal', to: '/admin/questions' },
  { label: 'Pengguna', to: '/admin/users' },
  { label: 'Langganan', to: '/admin/subscriptions' },
  { label: 'Pembayaran', to: '/admin/payments' },
  { label: 'Tinjauan Konten', to: '/admin/reviews' },
  { label: 'Pengaturan', to: '/admin/settings' },
];

export function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar title="EduPath Admin" items={adminNavItems} />
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Admin Panel</span>
            <Badge variant="primary">Fase 1</Badge>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
