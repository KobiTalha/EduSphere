'use client';

import { useEffect } from 'react';
import type { PropsWithChildren } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isReady && !user) {
      const qs = searchParams.toString();
      const from = `${pathname}${qs ? `?${qs}` : ''}`;
      router.replace(`/login?from=${encodeURIComponent(from)}`);
    }
  }, [isReady, user, pathname, searchParams, router]);

  if (!isReady || !user) {
    return (
      <div className="full-loader" role="status" aria-label="Loading session">
        <span className="spinner" />
      </div>
    );
  }

  return <>{children}</>;
}
