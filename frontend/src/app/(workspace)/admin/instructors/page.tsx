import type { Metadata } from 'next';
import { RoleBasedRoute } from '../../../../components/common/RoleBasedRoute';
import { InstructorsPage } from '../../../../features/admin/AdminPages';

export const metadata: Metadata = {
  title: 'Instructors',
  description: 'Manage instructor accounts and status.',
};

export default function AdminInstructorsPage() {
  return (
    <RoleBasedRoute roles={['ADMIN']}>
      <InstructorsPage />
    </RoleBasedRoute>
  );
}
