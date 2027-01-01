'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function CoursesError({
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
        <span className="eyebrow">COURSES ERROR</span>
        <h1>Could not load courses</h1>
        <p>{error.message || 'The course service returned an unexpected error.'}</p>
        <div className="action-bar">
          <button type="button" className="button primary" onClick={reset}>
            Try again
          </button>
          <Link className="button secondary" href="/">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
