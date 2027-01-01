import type { PropsWithChildren } from 'react';
import { AdaptiveWorkspaceShell } from '../../components/layout/AdaptiveWorkspaceShell';

export default function CoursesLayout({ children }: PropsWithChildren) {
  return <AdaptiveWorkspaceShell>{children}</AdaptiveWorkspaceShell>;
}
