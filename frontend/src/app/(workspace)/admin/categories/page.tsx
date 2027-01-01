import type { Metadata } from 'next';
import { RoleBasedRoute } from '../../../../components/common/RoleBasedRoute';
import { CategoriesPage } from '../../../../features/admin/AdminPages';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Create and organize course categories.',
};

export default function AdminCategoriesPage() {
  return (
    <RoleBasedRoute roles={['ADMIN']}>
      <CategoriesPage />
    </RoleBasedRoute>
  );
}
