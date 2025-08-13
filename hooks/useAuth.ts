import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';
import { UserRole, UserPermissions, getUserRole, getRolePermissions } from '@/utils/auth/roles';

interface AuthState {
  user: User | null;
  role: UserRole | null;
  permissions: UserPermissions | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
    permissions: null,
    loading: true,
    isAuthenticated: false,
  });

  const supabase = createClient();

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const role = await getUserRole(session.user);
          const permissions = role ? getRolePermissions(role) : null;
          
          setAuthState({
            user: session.user,
            role,
            permissions,
            loading: false,
            isAuthenticated: true,
          });
        } else {
          setAuthState({
            user: null,
            role: null,
            permissions: null,
            loading: false,
            isAuthenticated: false,
          });
        }
      } catch (error) {
        console.error('Error getting session:', error);
        setAuthState({
          user: null,
          role: null,
          permissions: null,
          loading: false,
          isAuthenticated: false,
        });
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const role = await getUserRole(session.user);
          const permissions = role ? getRolePermissions(role) : null;
          
          setAuthState({
            user: session.user,
            role,
            permissions,
            loading: false,
            isAuthenticated: true,
          });
        } else {
          setAuthState({
            user: null,
            role: null,
            permissions: null,
            loading: false,
            isAuthenticated: false,
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const hasPermission = (permission: keyof UserPermissions): boolean => {
    return authState.permissions?.[permission] ?? false;
  };

  const requireAuth = (): User => {
    if (!authState.isAuthenticated || !authState.user) {
      throw new Error('Authentication required');
    }
    return authState.user;
  };

  const requireRole = (requiredRole: UserRole): void => {
    if (!authState.isAuthenticated || authState.role !== requiredRole) {
      throw new Error(`Role '${requiredRole}' required`);
    }
  };

  const requirePermission = (permission: keyof UserPermissions): void => {
    if (!hasPermission(permission)) {
      throw new Error(`Permission '${permission}' required`);
    }
  };

  return {
    ...authState,
    hasPermission,
    requireAuth,
    requireRole,
    requirePermission,
  };
};
