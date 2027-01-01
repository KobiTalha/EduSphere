import type { Metadata } from 'next';
import { AuthPageClient } from '../../../features/auth/AuthForm';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Request a password reset token for your EduSphere account.',
};

export default function ForgotPasswordPage() {
  return <AuthPageClient mode="forgot-password" />;
}
