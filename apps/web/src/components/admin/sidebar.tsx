'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  Bell,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearToken } from '@/lib/api';

const nav = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Clients', href: '/admin/clients', icon: Users },
  { label: 'Projects', href: '/admin/projects', icon: FolderOpen },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
];

export function AdminSidebar() {
  const pathname = usePathname();

  function handleLogout() {
    clearToken();
    window.location.href = '/admin/login';
  }

  return (
    <aside className="flex h-screen w-56 flex-col border-r border-zinc-800 bg-zinc-950 px-3 py-5 fixed left-0 top-0">
      <div className="mb-8 px-2">
        <span className="text-xs font-bold tracking-[0.2em] text-zinc-500 uppercase">
          Projano
        </span>
        <div className="mt-0.5 text-[10px] text-zinc-600">Admin Console</div>
      </div>

      <nav className="flex-1 space-y-0.5">
        {nav.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors',
                active
                  ? 'bg-indigo-950/70 text-indigo-300'
                  : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4',
                  active ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400',
                )}
              />
              {label}
              {active && <ChevronRight className="ml-auto h-3 w-3 text-indigo-500" />}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2.5 rounded-md px-2 py-2 text-sm text-zinc-600 hover:bg-zinc-900 hover:text-zinc-300 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </aside>
  );
}
