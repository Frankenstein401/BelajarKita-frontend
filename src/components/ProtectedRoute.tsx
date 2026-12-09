import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { EmptyState } from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[60vh] items-center justify-center"
      >
        <div className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"
          />
          <span>Memuat sesi BelajarKita…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const target = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(target)}`}
        replace
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <EmptyState
          icon={<ShieldAlert aria-hidden="true" className="w-5 h-5" />}
          title="Akses Khusus Admin"
          description="Halaman Admin Studio hanya dapat diakses oleh akun dengan role ADMIN."
          action={
            <Link
              to="/learn"
              className={cn(
                buttonVariants({ variant: 'default', size: 'default' }),
                'rounded-xl',
              )}
            >
              Kembali ke Workspace Belajar
            </Link>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
