'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearToken } from '@/lib/api';
import { CLIENT_NAV, isClientNavActive } from '@/components/client/client-nav';

export function ClientMobileTopBar() {
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-2 border-b border-divider bg-surface/95 px-2 shadow-soft backdrop-blur-md lg:hidden">
      <div className="shrink-0 pl-2">
        <span className="text-sm font-bold tracking-tight text-foreground">Projano</span>
      </div>

      <nav
        className="flex min-w-0 flex-1 items-stretch justify-center gap-0.5"
        aria-label="Client portal"
      >
        {CLIENT_NAV.map(({ label, shortLabel, href, icon: Icon }) => {
          const active = isClientNavActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-colors',
                active
                  ? 'bg-primary-muted text-primary'
                  : 'text-muted-foreground hover:bg-card',
              )}
            >
              <Icon className={cn('h-5 w-5 shrink-0', active ? 'text-primary' : 'text-muted-foreground')} />
              <span className="max-w-full truncate text-[9px] font-semibold leading-none">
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
          window.location.href = '/login';
        }}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-card"
        aria-label="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </header>
  );
}
