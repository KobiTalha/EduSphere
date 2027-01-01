import { Suspense } from 'react';
import type { PropsWithChildren } from 'react';
import { ProtectedRoute } from '../../components/common/ProtectedRoute';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import WorkspaceLoading from './loading';

export default function WorkspaceLayout({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <ProtectedRoute>
        <DashboardLayout>{children}</DashboardLayout>
      </ProtectedRoute>
    </Suspense>
  );
}
