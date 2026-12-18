'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import { logout as logoutRequest } from '@/services/auth';
import type { CurrentUser, Role } from '@/services/schemas/auth';
import { hardNavigate } from '@/lib/navigation';

interface AuthContextValue {
  user: CurrentUser | null;
  hasRole: (role: Role) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  // Loaded on the server by the layout (getCurrentUser).
  user: CurrentUser | null;
  children: ReactNode;
}

export function AuthProvider({ user, children }: AuthProviderProps) {
  const locale = useLocale();

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      hasRole: (role) => user?.roles.includes(role) ?? false,
      logout: async () => {
        await logoutRequest();
        // Full reload so nothing from the previous session stays in memory.
        hardNavigate(`/${locale}/login`);
      },
    }),
    [user, locale],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
