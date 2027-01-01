'use client';

import type { PropsWithChildren } from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { UserRole } from '../../types';

export function RoleBasedRoute({
  roles,
  children,
}: PropsWithChildren<{ roles: UserRole[] }>) {
  const { user, isReady } = useAuth();

  if (!isReady) {
    return (
      <div className="full-loader" role="status">
        <span className="spinner" />
      </div>
    );
  }

  if (!user || !roles.includes(user.role)) {
    return (
      <section className="page-content">
        <div className="panel access-blocked" role="alert">
          <div className="access-blocked-icon">
            <ShieldAlert size={26} />
          </div>
          <span className="eyebrow">HTTP 403 · ACCESS BLOCKED</span>
          <h1>You do not have permission to view this page</h1>
          <p>
            Your current role (<b>{user?.role ?? 'GUEST'}</b>) is not authorized
            to access this resource. Permitted roles: {roles.join(', ')}.
          </p>
          <div className="action-bar">
            <Link className="button primary" href="/dashboard">
              Return to dashboard
            </Link>
            <Link className="button secondary" href="/courses">
              Browse courses
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
