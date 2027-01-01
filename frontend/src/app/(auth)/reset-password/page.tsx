import type { Metadata } from 'next';
import { AuthPageClient } from '../../../features/auth/AuthForm';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Reset password',
  description: 'Set a new password using your EduSphere reset token.',
};

export default function ResetPasswordPage() {
  return <AuthPageClient mode="reset-password" />;
}
