import { Check, Circle, Loader2, Pause } from 'lucide-react';
import { Badge, statusBadge } from '@/components/ui/badge';
import { formatCurrency, milestoneStatusLabel } from '@/lib/utils';
import { milestoneDurationLine } from '@/lib/milestone-display';
import type { Milestone } from '@/types/api';
import { cn } from '@/lib/utils';

function StepIcon({ status }: { status: Milestone['status'] }) {
  if (status === 'COMPLETED') {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success text-white">
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    );
  }
  if (status === 'IN_PROGRESS') {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-primary-muted text-primary">
        <Loader2 className="h-4 w-4 animate-spin" />
      </span>
    );
  }
  if (status === 'BLOCKED') {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-warning/30 bg-warning-muted text-warning">
        <Pause className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-divider bg-card text-muted-foreground">
      <Circle className="h-3 w-3" />
    </span>
  );
}

export function MilestoneTimeline({
  milestones,
  currency = 'USD',
  showAmounts = true,
}: {
  milestones: Milestone[];
  currency?: string;
  showAmounts?: boolean;
}) {
  if (milestones.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-divider px-6 py-10 text-center text-sm text-muted-foreground">
        No milestones yet. Your project manager will add delivery steps here.
      </p>
    );
  }

  return (
    <div className="space-y-0">
      {milestones.map((m, i) => {
        const duration = milestoneDurationLine(m);
        const isLast = i === milestones.length - 1;

        return (
          <div key={m.id} className="relative flex gap-4 pb-8">
            {!isLast && (
              <div
                className={cn(
                  'absolute left-4 top-9 w-0.5 -bottom-0',
                  m.status === 'COMPLETED' ? 'bg-success' : 'bg-divider',
                )}
                aria-hidden
              />
            )}
            <div className="relative z-10 shrink-0">
              <StepIcon status={m.status} />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Step {i + 1}
                  </span>
                  <h3 className="text-base font-semibold text-foreground">{m.title}</h3>
                </div>
                <Badge variant={statusBadge(m.status)} className="shrink-0">
                  {milestoneStatusLabel(m.status)}
                </Badge>
              </div>
              {m.description && (
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{m.description}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {showAmounts && m.allocatedAmount != null && (
                  <span className="font-medium text-muted-foreground">
                    {formatCurrency(Number(m.allocatedAmount), currency)}
                  </span>
                )}
                {duration && <span>{duration}</span>}
              </div>
              {m.status === 'COMPLETED' && (
                <p className="mt-2 text-xs text-success">✓ This step is complete</p>
              )}
              {m.status === 'IN_PROGRESS' && (
                <p className="mt-2 text-xs text-primary/90">Your team is working on this step</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
