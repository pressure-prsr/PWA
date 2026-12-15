import { Outlet } from 'react-router-dom';
import { BottomNav, Sidebar, ThemeToggle } from '@/components/navigation';
import { Button } from '@/components/ui';
import { useAuth } from '@/app/providers/AuthProvider';
import { NavItem } from '@/types/common';

const appNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/app/dashboard' },
  { label: 'Belajar', to: '/app/my-learning' },
  { label: 'Favorit', to: '/app/favorites' },
  { label: 'Statistik', to: '/app/statistics' },
  { label: 'Profil', to: '/app/profile' },
];

const mobileNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/app/dashboard' },
  { label: 'Belajar', to: '/app/my-learning' },
  { label: 'Statistik', to: '/app/statistics' },
  { label: 'Profil', to: '/app/profile' },
];

export function AppLayout() {
  const { profile, user, signOut } = useAuth();
  const displayName = profile?.display_name || user?.email || 'Pengguna';

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar title="EduPath" items={appNavItems} />
      <div className="flex flex-1 flex-col pb-20 lg:pb-0">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <span className="font-semibold text-foreground lg:hidden">EduPath</span>
          <span className="hidden text-sm font-medium text-muted lg:inline">
            Halo, {displayName}
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              Keluar
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      <BottomNav items={mobileNavItems} />
    </div>
  );
}
