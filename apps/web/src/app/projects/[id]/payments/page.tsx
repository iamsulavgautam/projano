'use client';
import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { SendHorizontal, ChevronLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { FinancialOverview } from '@/components/client/financial-overview';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import type { Payment, ProjectSummary } from '@/types/api';

function paymentStatusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'Awaiting payment',
    RECEIVED: 'Paid',
    OVERDUE: 'Overdue',
    CANCELLED: 'Cancelled',
  };
  return map[status] ?? status;
}

export default function ClientPaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(new Set());

  const { data: summary } = useQuery({
    queryKey: ['client', 'projects', projectId, 'summary'],
    queryFn: () =>
      api.get<ProjectSummary>(`/client/projects/${projectId}/summary`).then((r) => r.data),
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['client', 'projects', projectId, 'payments'],
    queryFn: () =>
      api.get<Payment[]>(`/client/projects/${projectId}/payments`).then((r) => r.data),
  });

  const notifyMutation = useMutation({
    mutationFn: (paymentId: string) =>
      api.post(`/client/projects/${projectId}/payments/${paymentId}/notify`, {}),
    onSuccess: (_, paymentId) => {
      setNotifiedIds((prev) => new Set(prev).add(paymentId));
    },
  });

  return (
    <div className="w-full min-w-0 max-w-4xl space-y-8">
      <Link
        href={`/projects/${projectId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to project
      </Link>

      <div>
        <h1 className="text-lg font-bold text-foreground">Payment history</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track invoices and payment status.</p>
      </div>

      {summary && (
        <FinancialOverview
          currency={summary.currency}
          budgetTotal={summary.budgetTotal}
          totalPaid={summary.financials.totalPaid}
          totalPending={summary.financials.totalPending}
          remaining={summary.financials.remaining}
          percentPaid={summary.financials.percentPaid}
        />
      )}

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading payments…</div>
      ) : payments.length === 0 ? (
        <p className="text-sm text-muted-foreground rounded-xl border border-dashed border-divider px-6 py-10 text-center">
          No payment records yet.
        </p>
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <Card key={p.id} className="border-divider bg-card">
              <CardContent className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl font-bold tabular-nums text-foreground">
                        {formatCurrency(Number(p.amount), p.currency)}
                      </span>
                      <Badge variant={statusBadge(p.status)}>
                        {paymentStatusLabel(p.status)}
                      </Badge>
                    </div>
                    {p.description && (
                      <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                    )}
                  </div>

                  {p.status === 'PENDING' && !notifiedIds.has(p.id) && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full shrink-0 sm:w-auto"
                      disabled={notifyMutation.isPending}
                      onClick={() => notifyMutation.mutate(p.id)}
                    >
                      <SendHorizontal className="h-3.5 w-3.5" />
                      I&apos;ve paid
                    </Button>
                  )}
                  {notifiedIds.has(p.id) && (
                    <span className="text-xs text-success shrink-0">Notified ✓</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
