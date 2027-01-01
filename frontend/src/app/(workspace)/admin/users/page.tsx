import type { Metadata } from 'next';
import { RoleBasedRoute } from '../../../../components/common/RoleBasedRoute';
import { UsersPage } from '../../../../features/admin/AdminPages';

export const metadata: Metadata = {
  title: 'Users',
  description: 'Review user accounts, roles, and active status.',
};

export default function AdminUsersPage() {
  return (
    <RoleBasedRoute roles={['ADMIN']}>
      <UsersPage />
    </RoleBasedRoute>
  );
}
