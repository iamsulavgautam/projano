'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Circle, Loader2, Pause, Wallet } from 'lucide-react';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, milestoneStatusLabel } from '@/lib/utils';
import { milestoneDurationLine } from '@/lib/milestone-display';
import {
  defaultPayUpToIndex,
  hasPendingPaymentForStep,
  isStepFullyPaid,
  milestoneCumulativeAmounts,
  remainingForStep,
  remainingThroughStep,
  totalOutstandingAmount,
} from '@/lib/milestone-payments';
import { BankQrPayModal, type PayModalContext } from '@/components/client/bank-qr-pay-modal';
import type { Milestone, Payment } from '@/types/api';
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

export function MilestonePayTimeline({
  projectId,
  milestones,
  currency = 'USD',
  totalPaidReceived = 0,
  payments = [],
}: {
  projectId: string;
  milestones: Milestone[];
  currency?: string;
  totalPaidReceived?: number;
  payments?: Payment[];
}) {
  const queryClient = useQueryClient();
  const cumulativeByIndex = useMemo(
    () => milestoneCumulativeAmounts(milestones),
    [milestones],
  );

  const defaultIndex = useMemo(() => defaultPayUpToIndex(milestones), [milestones]);

  const totalOutstanding = useMemo(
    () => totalOutstandingAmount(cumulativeByIndex, totalPaidReceived),
    [cumulativeByIndex, totalPaidReceived],
  );

  const [selectedIndex, setSelectedIndex] = useState(defaultIndex);
  const [payModal, setPayModal] = useState<PayModalContext | null>(null);

  useEffect(() => {
    setSelectedIndex(defaultIndex);
  }, [defaultIndex]);

  const payUpThroughRemaining = remainingThroughStep(
    cumulativeByIndex,
    selectedIndex,
    totalPaidReceived,
  );
  const selectedMilestone = milestones[selectedIndex];
  const payUpFullyPaid = totalOutstanding <= 0;
  const payUpDisplayAmount = payUpThroughRemaining;

  function invalidateProjectQueries() {
    queryClient.invalidateQueries({ queryKey: ['client', 'projects', projectId] });
  }

  function openPayModal(
    index: number,
    stepLabel: string,
    mode: 'step' | 'cumulative',
  ) {
    const m = milestones[index];
    const amount =
      mode === 'step'
        ? remainingForStep(cumulativeByIndex, index, totalPaidReceived)
        : remainingThroughStep(cumulativeByIndex, index, totalPaidReceived);
    if (amount <= 0) return;
    setPayModal({
      projectId,
      milestoneId: m.id,
      title: m.title,
      amount,
      currency,
      stepLabel,
      mode,
    });
  }

  if (milestones.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-divider px-6 py-10 text-center text-sm text-muted-foreground">
        No milestones yet. Your project manager will add delivery steps here.
      </p>
    );
  }

  return (
    <>
      <div className="space-y-0">
        {milestones.map((m, i) => {
          const duration = milestoneDurationLine(m);
          const stepAmount = Number(m.allocatedAmount ?? 0);
          const isSelected = selectedIndex === i;
          const isLast = i === milestones.length - 1;
          const stepPaid = isStepFullyPaid(cumulativeByIndex, i, totalPaidReceived);
          const stepPending = hasPendingPaymentForStep(payments, i + 1);
          const stepDue = remainingForStep(cumulativeByIndex, i, totalPaidReceived);

          return (
            <div key={m.id} className="relative flex gap-4 pb-6">
              {!isLast && (
                <div
                  className={cn(
                    'absolute left-4 top-9 w-0.5 -bottom-0',
                    m.status === 'COMPLETED' ? 'bg-success' : 'bg-divider',
                  )}
                  aria-hidden
                />
              )}
              <div className="relative z-10 shrink-0 pt-0.5">
                <StepIcon status={m.status} />
              </div>
              <div
                className={cn(
                  'min-w-0 flex-1 rounded-xl border p-4 transition-colors cursor-pointer',
                  isSelected
                    ? 'border-primary/30 bg-inset shadow-soft ring-1 ring-primary/15'
                    : 'border-divider bg-card shadow-soft hover:border-primary/20 hover:shadow-card',
                )}
                onClick={() => setSelectedIndex(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIndex(i);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Step {i + 1}
                    </span>
                    <h3 className="text-base font-semibold text-foreground break-words">{m.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {stepPaid && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-success">
                        Paid
                      </span>
                    )}
                    {stepPending && !stepPaid && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-warning">
                        Awaiting confirmation
                      </span>
                    )}
                    <Badge variant={statusBadge(m.status)} className="w-fit shrink-0">
                      {milestoneStatusLabel(m.status)}
                    </Badge>
                  </div>
                </div>
                {m.description && (
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{m.description}</p>
                )}
                {duration && <p className="mt-1 text-xs text-muted-foreground">{duration}</p>}

                {stepAmount > 0 && (
                  <div
                    className="mt-3 flex flex-col gap-2 rounded-xl border border-divider/60 bg-inset px-3 py-2.5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-sm font-medium tabular-nums text-foreground">
                      {formatCurrency(stepAmount, currency)}
                      {stepPaid && (
                        <span className="ml-2 text-xs font-normal text-success">received</span>
                      )}
                      {!stepPaid && stepDue < stepAmount && stepDue > 0 && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          {formatCurrency(stepDue, currency)} due
                        </span>
                      )}
                    </span>
                    {stepPaid ? (
                      <span className="text-xs text-success sm:shrink-0">No payment needed</span>
                    ) : stepPending ? (
                      <span className="text-xs text-warning sm:shrink-0">Manager reviewing</span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 w-full text-xs sm:w-auto"
                        onClick={() => openPayModal(i, `step ${i + 1}`, 'step')}
                      >
                        <Wallet className="h-3.5 w-3.5" />
                        Pay {formatCurrency(stepDue, currency)}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-primary/20 bg-card px-5 py-5 shadow-card ring-1 ring-primary/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-primary/90">
              Pay up to here
            </div>
            <div className="text-xl font-bold tabular-nums text-foreground">
              {payUpFullyPaid
                ? 'Paid'
                : payUpDisplayAmount > 0
                  ? formatCurrency(payUpDisplayAmount, currency)
                  : '—'}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {payUpFullyPaid ? (
                'All milestone balances are covered'
              ) : (
                <>
                  Sum of milestone amounts through step {selectedIndex + 1}
                  {selectedMilestone ? ` · ${selectedMilestone.title}` : ''}
                  {totalOutstanding !== payUpDisplayAmount && (
                    <>
                      {' · '}
                      <span className="font-medium text-foreground">
                        {formatCurrency(totalOutstanding, currency)} due on all steps
                      </span>
                    </>
                  )}
                </>
              )}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            className="w-full shrink-0 sm:w-auto"
            disabled={payUpFullyPaid || payUpDisplayAmount <= 0 || !selectedMilestone}
            onClick={() =>
              selectedMilestone &&
              openPayModal(selectedIndex, `through step ${selectedIndex + 1}`, 'cumulative')
            }
          >
            <Wallet className="h-4 w-4" />
            {payUpFullyPaid ? 'All paid' : 'Pay up to here'}
          </Button>
        </div>
      </div>

      <BankQrPayModal
        open={!!payModal}
        context={payModal}
        onClose={() => setPayModal(null)}
        onSuccess={invalidateProjectQueries}
      />
    </>
  );
}
