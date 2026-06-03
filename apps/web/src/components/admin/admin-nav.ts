import { LayoutDashboard, Users, FolderOpen, Bell, type LucideIcon } from 'lucide-react';

export const ADMIN_NAV = [
  { label: 'Dashboard', shortLabel: 'Home', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Clients', shortLabel: 'Clients', href: '/admin/clients', icon: Users },
  { label: 'Projects', shortLabel: 'Projects', href: '/admin/projects', icon: FolderOpen },
  { label: 'Notifications', shortLabel: 'Alerts', href: '/admin/notifications', icon: Bell },
] as const satisfies ReadonlyArray<{
  label: string;
  shortLabel: string;
  href: string;
  icon: LucideIcon;
}>;

export function isAdminNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}
