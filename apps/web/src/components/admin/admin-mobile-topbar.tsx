'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearToken } from '@/lib/api';
import { ADMIN_NAV, isAdminNavActive } from '@/components/admin/admin-nav';

export function AdminMobileTopBar() {
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-1 border-b border-divider bg-surface/95 px-1.5 shadow-soft backdrop-blur-md lg:hidden">
      <div className="w-12 shrink-0 pl-1">
        <span className="block text-sm font-bold leading-tight text-foreground">Projano</span>
      </div>

      <nav
        className="flex min-w-0 flex-1 items-stretch justify-center gap-0.5 overflow-x-auto"
        aria-label="Admin console"
      >
        {ADMIN_NAV.map(({ label, shortLabel, href, icon: Icon }) => {
          const active = isAdminNavActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 transition-colors',
                active
                  ? 'bg-primary-muted text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground')} />
              <span className="max-w-full truncate text-[8px] font-semibold leading-none">
                {shortLabel}
              </span>
              <span className="sr-only">{label}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => {
          clearToken();
          window.location.href = '/admin/login';
        }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </header>
  );
}
