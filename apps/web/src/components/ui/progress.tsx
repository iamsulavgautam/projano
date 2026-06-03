'use client';
import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/lib/utils';

function clampPercent(value: number | null | undefined): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, n));
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => {
  const pct = clampPercent(value);

  return (
    <ProgressPrimitive.Root
      ref={ref}
      value={pct}
      max={100}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-muted', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
        style={{ width: `${pct}%`, transform: 'none' }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = ProgressPrimitive.Root.displayName;

/** Received (primary) + pending confirmation (warning) against budget. */
export function PaymentProgressBar({
  budgetTotal,
  totalPaid,
  totalPending,
  className,
}: {
  budgetTotal: number;
  totalPaid: number;
  totalPending: number;
  className?: string;
}) {
  const base = budgetTotal > 0 ? budgetTotal : 0;
  const receivedPct = base > 0 ? clampPercent((totalPaid / base) * 100) : 0;
  const pendingPct =
    base > 0
      ? clampPercent((totalPending / base) * 100)
      : 0;
  const combined = Math.min(100, receivedPct + pendingPct);

  return (
    <div
      className={cn('relative h-2.5 w-full overflow-hidden rounded-full bg-muted', className)}
      role="progressbar"
      aria-valuenow={combined}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {receivedPct > 0 && (
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          style={{ width: `${receivedPct}%` }}
        />
      )}
      {pendingPct > 0 && (
        <div
          className="absolute inset-y-0 rounded-full bg-warning"
          style={{ left: `${receivedPct}%`, width: `${pendingPct}%` }}
        />
      )}
    </div>
  );
}

export { Progress };
