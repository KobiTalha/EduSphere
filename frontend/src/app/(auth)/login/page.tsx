import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthPageClient } from '../../../features/auth/AuthForm';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your EduSphere workspace.',
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="full-loader" role="status">
          <span className="spinner" />
        </div>
      }
    >
      <AuthPageClient mode="login" />
    </Suspense>
  );
}
