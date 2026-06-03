import { ClientShell } from '@/components/client/client-shell';

export default function ClientProjectsLayout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
