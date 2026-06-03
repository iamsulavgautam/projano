import { ClientMobileTopBar } from '@/components/client/client-mobile-topbar';
import { ClientSidebar } from '@/components/client/client-sidebar';

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <ClientSidebar />
      <div className="relative flex min-h-screen min-w-0 flex-1 flex-col">
        <ClientMobileTopBar />
        <main className="min-h-0 flex-1 overflow-x-hidden px-4 pb-12 pt-5 max-lg:pt-[calc(3.5rem+1rem)] sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
