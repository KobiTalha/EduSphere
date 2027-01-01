'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

export function LandingRedirect() {
  const { user, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && user) {
      router.replace('/dashboard');
    }
  }, [isReady, user, router]);

  return null;
}
