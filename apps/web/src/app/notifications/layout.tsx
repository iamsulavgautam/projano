import { ClientSidebar } from '@/components/client/client-sidebar';

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <ClientSidebar />
      <main className="ml-56 flex-1 min-h-screen p-8">{children}</main>
    </div>
  );
}
