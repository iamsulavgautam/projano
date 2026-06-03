import { LayoutDashboard, FolderOpen, Bell, type LucideIcon } from 'lucide-react';

export const CLIENT_NAV = [
  { label: 'Dashboard', shortLabel: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', shortLabel: 'Projects', href: '/projects', icon: FolderOpen },
  { label: 'Notifications', shortLabel: 'Alerts', href: '/notifications', icon: Bell },
] as const satisfies ReadonlyArray<{
  label: string;
  shortLabel: string;
  href: string;
  icon: LucideIcon;
}>;

export function isClientNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}
