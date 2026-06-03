import { Card, CardContent } from '@/components/ui/card';
import { PaymentProgressBar } from '@/components/ui/progress';
import { SectionHeader } from '@/components/ui/section-header';
import { formatCurrency } from '@/lib/utils';

export function FinancialOverview({
  currency,
  budgetTotal,
  totalPaid,
  totalPending,
  remaining,
}: {
  currency: string;
  budgetTotal: number;
  totalPaid: number;
  totalPending: number;
  remaining: number;
  percentPaid?: number;
}) {
  const receivedPct =
    budgetTotal > 0 ? Math.min(100, Math.round((totalPaid / budgetTotal) * 100)) : 0;
  const pendingPct =
    budgetTotal > 0 ? Math.min(100, Math.round((totalPending / budgetTotal) * 100)) : 0;

  return (
    <section>
      <SectionHeader title="Financial Overview" className="mb-4" />
      <Card>
        <CardContent className="space-y-6 p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="stat-tile text-center sm:text-left">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Total Budget
              </div>
              <div className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(budgetTotal, currency)}
              </div>
              <div className="mt-4 space-y-2.5 border-t border-divider/80 pt-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Paid amount</span>
                  <span className="font-semibold tabular-nums text-success">
                    {formatCurrency(totalPaid, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Pending payment</span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {formatCurrency(totalPending, currency)}
                  </span>
                </div>
              </div>
            </div>
            <div className="stat-tile text-center sm:text-left">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Remaining
              </div>
              <div className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(remaining, currency)}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Budget minus received payments
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-divider/80 bg-muted px-4 py-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-foreground">Payment progress</span>
              <span className="tabular-nums text-xs font-semibold text-foreground sm:text-sm">
                {receivedPct}% received
                {pendingPct > 0 && (
                  <span className="text-warning-foreground"> · {pendingPct}% pending</span>
                )}
              </span>
            </div>
            <PaymentProgressBar
              budgetTotal={budgetTotal}
              totalPaid={totalPaid}
              totalPending={totalPending}
            />
            {receivedPct === 0 && pendingPct === 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Increases when your manager records a received payment or confirms a payment you
                submitted.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
