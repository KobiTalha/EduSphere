'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '../types';

type AuthValue = {
  user: User | null;
  isReady: boolean;
  login: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  hydrate: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

function expiresAt(token: string): number {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(part)) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);
  const qc = useQueryClient();

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('edusphere_token');
      window.sessionStorage.removeItem('edusphere_user');
      window.localStorage.removeItem('edusphere_token');
      window.localStorage.removeItem('edusphere_user');
    }
    setUser(null);
    qc.clear();
  }, [qc]);

  const hydrate = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      if (
        !window.sessionStorage.getItem('edusphere_token') &&
        window.localStorage.getItem('edusphere_token')
      ) {
        for (const key of ['edusphere_token', 'edusphere_user']) {
          const value = window.localStorage.getItem(key);
          if (value) window.sessionStorage.setItem(key, value);
          window.localStorage.removeItem(key);
        }
      }
      const token = window.sessionStorage.getItem('edusphere_token');
      const stored = JSON.parse(
        window.sessionStorage.getItem('edusphere_user') || 'null',
      ) as User | null;
      if (
        token &&
        expiresAt(token) > Date.now() &&
        stored &&
        ['ADMIN', 'INSTRUCTOR', 'TA', 'STUDENT'].includes(stored.role)
      ) {
        setUser(stored);
      } else {
        window.sessionStorage.removeItem('edusphere_token');
        window.sessionStorage.removeItem('edusphere_user');
        setUser(null);
      }
    } catch {
      setUser(null);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = useCallback((token: string, nextUser: User) => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('edusphere_token', token);
      window.sessionStorage.setItem('edusphere_user', JSON.stringify(nextUser));
    }
    setUser(nextUser);
    setIsReady(true);
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('edusphere_user', JSON.stringify(nextUser));
    }
    setUser(nextUser);
  }, []);

  useEffect(() => {
    if (!user || typeof window === 'undefined') return;
    const expiry = expiresAt(
      window.sessionStorage.getItem('edusphere_token') || '',
    );
    const timer = window.setTimeout(
      logout,
      Math.max(0, Math.min(expiry - Date.now(), 2147483647)),
    );
    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const value = useMemo(
    () => ({ user, isReady, login, updateUser, logout, hydrate }),
    [user, isReady, login, updateUser, logout, hydrate],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
