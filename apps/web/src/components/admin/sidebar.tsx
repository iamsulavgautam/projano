'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearToken } from '@/lib/api';
import { ADMIN_NAV, isAdminNavActive } from '@/components/admin/admin-nav';

export function AdminSidebar() {
  const pathname = usePathname();

  function handleLogout() {
    clearToken();
    window.location.href = '/admin/login';
  }

  return (
    <aside className="sticky top-0 z-40 hidden h-screen w-56 shrink-0 flex-col border-r border-divider bg-surface px-3 py-6 shadow-soft lg:flex">
      <div className="mb-8 border-b border-divider/80 px-3 pb-6">
        <span className="text-base font-bold tracking-tight text-foreground">Projano</span>
        <div className="mt-0.5 text-xs font-medium text-muted-foreground">Admin console</div>
      </div>

      <nav className="flex-1 space-y-1 px-1" aria-label="Admin console">
        {ADMIN_NAV.map(({ label, href, icon: Icon }) => {
          const active = isAdminNavActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-primary-muted text-primary shadow-soft'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4',
                  active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                )}
              />
              {label}
              {active && <ChevronRight className="ml-auto h-3.5 w-3.5 text-primary" />}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mx-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </aside>
  );
}
