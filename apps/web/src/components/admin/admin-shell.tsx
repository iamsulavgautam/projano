'use client';

import { usePathname } from 'next/navigation';
import { AdminMobileTopBar } from '@/components/admin/admin-mobile-topbar';
import { AdminSidebar } from '@/components/admin/sidebar';

const AUTH_PATHS = ['/admin/login'];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <div className="relative flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminMobileTopBar />
        <main className="min-h-0 flex-1 overflow-x-hidden px-4 pb-12 pt-5 max-lg:pt-[calc(3.5rem+1rem)] sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
