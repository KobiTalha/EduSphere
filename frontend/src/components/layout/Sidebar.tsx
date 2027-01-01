'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  ClipboardList,
  FileClock,
  Folder,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  Shield,
  Sun,
  UserRound,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { initials, titleCase } from '../../lib/utils';
import { Brand } from '../common/Brand';

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const items = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    {
      to: '/courses',
      label:
        user.role === 'STUDENT'
          ? 'Course catalogue'
          : user.role === 'TA'
            ? 'Assigned courses'
            : 'Courses',
      icon: BookOpen,
    },
    ...(user.role === 'STUDENT'
      ? [{ to: '/learning', label: 'My learning', icon: GraduationCap }]
      : []),
    { to: '/assignments', label: 'Assignments', icon: ClipboardList },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile settings', icon: UserRound },
  ];

  const adminItems = [
    { to: '/admin/instructors', label: 'Instructors', icon: UserRoundCheck },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/categories', label: 'Categories', icon: Folder },
    { to: '/admin/ta-assignments', label: 'TA assignments', icon: Shield },
    { to: '/admin/audit', label: 'Audit logs', icon: FileClock },
  ];

  const isActive = (to: string) =>
    pathname === to || (to !== '/dashboard' && pathname.startsWith(`${to}/`));

  const nav = (list: typeof items) =>
    list.map(({ to, label, icon: Icon }) => (
      <Link
        key={to}
        href={to}
        onClick={onClose}
        className={`nav-item ${isActive(to) ? 'active' : ''}`}
      >
        <Icon size={17} />
        {label}
      </Link>
    ));

  return (
    <aside className={`sidebar ${open ? 'nav-open' : ''}`}>
      <div className="sidebar-top">
        <Link href="/dashboard" onClick={onClose}>
          <Brand />
        </Link>
        <button
          type="button"
          className="icon-button mobile-close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>
      <div className="workspace-switch">
        <span className="workspace-mark">
          <GraduationCap size={18} />
        </span>
        <span>
          <b>EduSphere</b>
          <small>{titleCase(user.role.toLowerCase())} workspace</small>
        </span>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Workspace">
        {nav(items)}
        {user.role === 'ADMIN' && (
          <>
            <div className="nav-label">ADMINISTRATION</div>
            {nav(adminItems)}
          </>
        )}
      </nav>
      <div className="sidebar-bottom">
        <button
          type="button"
          className="nav-item settings-link"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}{' '}
          {theme === 'dark' ? 'Light appearance' : 'Dark appearance'}
        </button>
        <div className="profile">
          <span className="user-avatar">{initials(user.full_name)}</span>
          <span className="profile-copy">
            <b>{user.full_name}</b>
            <small>{user.email}</small>
          </span>
          <button
            type="button"
            className="signout-button"
            onClick={() => {
              logout();
              router.replace('/login');
            }}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
