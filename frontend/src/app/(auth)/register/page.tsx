import type { Metadata } from 'next';
import { AuthPageClient } from '../../../features/auth/AuthForm';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a student account on EduSphere.',
};

export default function RegisterPage() {
  return <AuthPageClient mode="register" />;
}
