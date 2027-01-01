import type { Metadata } from 'next';
import { RoleBasedRoute } from '../../../../components/common/RoleBasedRoute';
import { AuditPage } from '../../../../features/admin/AdminPages';

export const metadata: Metadata = {
  title: 'Audit logs',
  description: 'Inspect recorded system mutations and actor details.',
};

export default function AdminAuditPage() {
  return (
    <RoleBasedRoute roles={['ADMIN']}>
      <AuditPage />
    </RoleBasedRoute>
  );
}
