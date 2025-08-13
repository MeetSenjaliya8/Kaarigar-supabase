'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { UserRole, UserPermissions } from '@/utils/auth/roles';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  requiredPermission?: keyof UserPermissions;
  fallbackPath?: string;
  showLoading?: boolean;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  requiredPermission,
  fallbackPath = '/login',
  showLoading = true,
}: ProtectedRouteProps) {
  const { isAuthenticated, role, hasPermission, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // Check authentication
      if (!isAuthenticated) {
        router.push(fallbackPath);
        return;
      }

      // Check role requirement
      if (requiredRole && role !== requiredRole) {
        router.push('/error?message=Access denied: Insufficient role');
        return;
      }

      // Check permission requirement
      if (requiredPermission && !hasPermission(requiredPermission)) {
        router.push('/error?message=Access denied: Insufficient permissions');
        return;
      }
    }
  }, [isAuthenticated, role, loading, requiredRole, requiredPermission, router, hasPermission, fallbackPath]);

  // Show loading state
  if (loading && showLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show nothing while redirecting
  if (!loading && (!isAuthenticated || 
      (requiredRole && role !== requiredRole) ||
      (requiredPermission && !hasPermission(requiredPermission)))) {
    return null;
  }

  return <>{children}</>;
}

// Convenience wrapper components
export function CompanyProtectedRoute({ children, ...props }: Omit<ProtectedRouteProps, 'requiredRole'>) {
  return (
    <ProtectedRoute requiredRole="company" {...props}>
      {children}
    </ProtectedRoute>
  );
}

export function CandidateProtectedRoute({ children, ...props }: Omit<ProtectedRouteProps, 'requiredRole'>) {
  return (
    <ProtectedRoute requiredRole="candidate" {...props}>
      {children}
    </ProtectedRoute>
  );
}

export function PostJobProtectedRoute({ children, ...props }: Omit<ProtectedRouteProps, 'requiredPermission'>) {
  return (
    <ProtectedRoute requiredPermission="canPostJobs" {...props}>
      {children}
    </ProtectedRoute>
  );
}
