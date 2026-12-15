import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { Skeleton } from '@/components/feedback';
import { ErrorState } from '@/components/feedback';

interface ProtectedRouteProps {
  children: ReactNode;
  requireStaff?: boolean;
}

export function ProtectedRoute({ children, requireStaff = false }: ProtectedRouteProps) {
  const { isAuthenticated, isStaff, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireStaff && !isStaff) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <ErrorState
          title="Akses Ditolak"
          description="Halaman ini hanya dapat diakses oleh editor atau administrator."
        />
      </div>
    );
  }

  return <>{children}</>;
}
