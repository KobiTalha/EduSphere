'use client';

import Link from 'next/link';
import type { PropsWithChildren } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Brand } from '../common/Brand';
import { DashboardLayout } from './DashboardLayout';

/**
 * Wraps public SSR pages (/courses, /courses/[id]):
 * - Authenticated users see the full DashboardLayout (Sidebar + Topbar).
 * - Public visitors see a lightweight public header matching the Figma landing chrome.
 */
export function AdaptiveWorkspaceShell({ children }: PropsWithChildren) {
  const { user, isReady } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (isReady && user) {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  return (
    <div className="app-shell">
      <header className="public-header">
        <Link href="/">
          <Brand />
        </Link>
        <div className="public-header-actions">
          <Link className="button secondary" href="/courses">
            Catalogue
          </Link>
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label="Toggle appearance"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link className="button secondary" href="/login">
            Sign in
          </Link>
          <Link className="button primary" href="/register">
            Create account
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
