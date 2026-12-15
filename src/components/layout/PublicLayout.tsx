import { Link, Outlet } from 'react-router-dom';
import { Navbar } from '@/components/navigation';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-surface py-6 text-sm text-muted">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p>EduPath — Learn More. Grow Every Day.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-foreground">
              Privasi
            </Link>
            <Link to="/terms" className="hover:text-foreground">
              Ketentuan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
