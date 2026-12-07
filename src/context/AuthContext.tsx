import React, { createContext, useContext } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminRole, AdminUser } from '../types';

interface AuthContextValue {
  authenticated: boolean;
  loading: boolean;
  user: AdminUser | null;
  csrfToken: string | null;
  login: (email: string, password: string, totpCode?: string) => Promise<{ ok: boolean; requires2FA?: boolean; error?: string }>;
  logout: () => Promise<void>;
  hasRole: (allowed: AdminRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { adminSession, loginAdmin, logoutAdmin } = useStore();

  const hasRole = (allowed: AdminRole[]) => {
    if (!adminSession.user) return false;
    return allowed.includes(adminSession.user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        authenticated: adminSession.authenticated,
        loading: adminSession.loading,
        user: adminSession.user,
        csrfToken: adminSession.csrfToken,
        login: loginAdmin,
        logout: logoutAdmin,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
