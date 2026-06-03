import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { ClientDashboardOverview } from '@/types/api';
import { FolderOpen, Clock, CheckCircle2, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

function formatAmountToPay(amountToPay: ClientDashboardOverview['amountToPay']): string {
  if (amountToPay.length === 0) return '—';
  return amountToPay
    .map(({ currency, amount }) => formatCurrency(amount, currency))
    .join(' · ');
}

export function DashboardOverview({ overview }: { overview: ClientDashboardOverview }) {
  const stats = [
    {
      label: 'Total projects',
      value: overview.totalProjects,
      icon: FolderOpen,
      iconBg: 'bg-inset text-foreground',
    },
    {
      label: 'In progress',
      value: overview.pendingProjects,
      sub: 'Active or on hold',
      icon: Clock,
      iconBg: 'bg-accent-muted text-accent-foreground',
    },
    {
      label: 'Completed',
      value: overview.completedProjects,
      icon: CheckCircle2,
      iconBg: 'bg-success-muted text-success',
    },
    {
      label: 'Amount to pay',
      value: formatAmountToPay(overview.amountToPay),
      sub:
        overview.amountToPay.length === 0
          ? 'No balance due'
          : 'Budget minus received payments',
      icon: Wallet,
      iconBg: 'bg-warning-muted text-warning',
      valueClass: 'text-lg sm:text-xl',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ label, value, sub, icon: Icon, iconBg, valueClass }) => (
        <Card key={label} className="overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="section-label">{label}</div>
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-divider/60 shadow-soft',
                  iconBg,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div
              className={cn(
                'mt-3 font-bold tabular-nums tracking-tight text-foreground',
                valueClass ?? 'text-2xl',
              )}
            >
              {value}
            </div>
            {sub && <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{sub}</div>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
