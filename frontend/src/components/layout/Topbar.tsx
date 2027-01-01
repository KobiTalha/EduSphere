'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useKeyShortcut } from '../../hooks/useKeyShortcut';
import { initials } from '../../lib/utils';

const LABELS: Record<string, string> = {
  dashboard: 'Overview',
  courses: 'Courses',
  learning: 'My learning',
  assignments: 'Assignments',
  notifications: 'Notifications',
  profile: 'Profile settings',
  instructors: 'Instructors',
  users: 'Users',
  categories: 'Categories',
  'ta-assignments': 'TA assignments',
  audit: 'Audit logs',
};

export function Topbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState('');

  const focusSearch = useCallback(() => {
    document.getElementById('global-search')?.focus();
  }, []);
  useKeyShortcut('k', focusSearch);

  const segments = pathname.split('/').filter(Boolean);
  const name =
    LABELS[segments[segments.length - 1]] ||
    (segments.includes('assignments')
      ? 'Assignment details'
      : 'Course details');

  return (
    <>
      <div className="breadcrumbs">
        <span>Workspace</span>
        <b>{name}</b>
      </div>
      <div className="top-actions">
        <form
          className="top-search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = search.trim();
            router.push(q ? `/courses?search=${encodeURIComponent(q)}` : '/courses');
            setSearch('');
          }}
        >
          <button
            type="button"
            className="search-focus"
            aria-label="Focus course search"
            onClick={focusSearch}
          >
            <Search size={15} />
          </button>
          <input
            id="global-search"
            placeholder="Search courses…"
            aria-label="Search courses"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <kbd>⌘ K</kbd>
        </form>
        <button
          type="button"
          className="icon-button theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle appearance"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <Link
          className="icon-button"
          href="/notifications"
          aria-label="Notifications"
        >
          <Bell size={17} />
        </Link>
        {user && (
          <Link
            href="/profile"
            className="top-avatar"
            title={user.full_name}
            aria-label={`Profile: ${user.full_name}`}
          >
            {initials(user.full_name)}
          </Link>
        )}
      </div>
    </>
  );
}
