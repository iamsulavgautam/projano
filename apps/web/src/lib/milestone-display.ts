import { formatDate, formatDays } from '@/lib/utils';
import type { Milestone } from '@/types/api';

export function milestoneDurationLine(m: Milestone): string {
  const planned = m.estimatedDays
    ? `Planned: ${formatDays(m.estimatedDays)}`
    : m.dueDate
      ? `Due ${formatDate(m.dueDate)}`
      : null;

  if (m.status === 'COMPLETED') {
    const completed = m.actualDays
      ? `Delivered in ${formatDays(m.actualDays)}`
      : 'Delivered';
    if (planned) return `${planned} · ${completed}`;
    return completed;
  }

  if (planned) return planned;
  return '';
}

export function milestoneProgressPercent(stats: {
  total: number;
  completed: number;
}): number {
  if (stats.total === 0) return 0;
  return Math.round((stats.completed / stats.total) * 100);
}
