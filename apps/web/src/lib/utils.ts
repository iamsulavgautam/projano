import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_LOCALE: Record<string, string> = {
  NPR: 'en-NP',
};

export function formatCurrency(
  amount: number | string,
  currency = 'USD',
): string {
  const code = currency.toUpperCase();
  const locale = CURRENCY_LOCALE[code] ?? 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function percentColor(pct: number): string {
  if (pct >= 90) return 'text-danger';
  if (pct >= 70) return 'text-warning';
  return 'text-success';
}

export function formatDays(days: number | null | undefined): string {
  if (days == null || days < 1) return '—';
  return days === 1 ? '1 day' : `${days} days`;
}

/** Client-friendly labels (Fiverr / Upwork style). */
export function milestoneStatusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'Up next',
    IN_PROGRESS: 'In progress',
    COMPLETED: 'Delivered',
    BLOCKED: 'On hold',
  };
  return map[status] ?? status;
}

export function projectStatusLabel(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: 'Active',
    ON_HOLD: 'On hold',
    COMPLETED: 'Completed',
    ARCHIVED: 'Archived',
  };
  return map[status] ?? status;
}
