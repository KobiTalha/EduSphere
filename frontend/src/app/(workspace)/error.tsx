'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="page-content">
      <div className="panel access-blocked" role="alert">
        <div className="access-blocked-icon">
          <AlertCircle size={26} />
        </div>
        <span className="eyebrow">WORKSPACE ERROR</span>
        <h1>Something went wrong in your workspace</h1>
        <p>{error.message || 'An unexpected error occurred while rendering this view.'}</p>
        <div className="action-bar">
          <button type="button" className="button primary" onClick={reset}>
            Try again
          </button>
          <Link className="button secondary" href="/dashboard">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
