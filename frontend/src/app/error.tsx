'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-content">
      <div className="panel access-blocked" role="alert">
        <div className="access-blocked-icon">
          <AlertCircle size={26} />
        </div>
        <span className="eyebrow">UNEXPECTED ERROR</span>
        <h1>Something went wrong</h1>
        <p>{error.message || 'An unexpected error occurred while loading this page.'}</p>
        <div className="action-bar">
          <button type="button" className="button primary" onClick={reset}>
            Try again
          </button>
          <Link className="button secondary" href="/">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
