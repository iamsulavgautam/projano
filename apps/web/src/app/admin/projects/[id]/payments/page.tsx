'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/admin/stat-card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate, formatCurrency } from '@/lib/utils';
import { buildAdminPaymentPayload } from '@/lib/payment-payload';
import type { Payment } from '@/types/api';

const schema = z.object({
  amount: z.coerce.number().min(0.01),
  description: z.string().optional(),
  referenceNote: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['PENDING', 'RECEIVED', 'OVERDUE', 'CANCELLED']).default('PENDING'),
});
type FormData = z.infer<typeof schema>;

interface FinancialSummary {
  budgetTotal: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  remaining: number;
  currency: string;
}

function needsReview(p: Payment): boolean {
  return (
    p.status === 'PENDING' &&
    (p.notifications?.some((n) => !n.isReviewed) ?? false)
  );
}

export default function PaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [formMode, setFormMode] = useState<'received' | 'invoice' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'payments'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'payments', 'summary'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'summary'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['client'] });
  };

  const { data: payments = [] } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'payments'],
    queryFn: () =>
      api.get<Payment[]>(`/admin/projects/${projectId}/payments`).then((r) => r.data),
  });

  const { data: summary } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'payments', 'summary'],
    queryFn: () =>
      api.get<FinancialSummary>(`/admin/projects/${projectId}/payments/summary`).then((r) => r.data),
  });

  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'RECEIVED' },
  });

  const openForm = (mode: 'received' | 'invoice') => {
    setFormError(null);
    setFormMode(mode);
    reset({
      amount: undefined,
      description: mode === 'received' ? 'Payment received' : '',
      referenceNote: '',
      dueDate: '',
      status: mode === 'received' ? 'RECEIVED' : 'PENDING',
    });
  };

  const createMutation = useMutation({
    mutationFn: ({
      data,
      mode,
      currency,
    }: {
      data: FormData;
      mode: 'received' | 'invoice';
      currency: string;
    }) =>
      api.post(
        `/admin/projects/${projectId}/payments`,
        buildAdminPaymentPayload(data, mode, currency),
      ),
    onSuccess: () => {
      setFormError(null);
      invalidate();
      reset();
      setFormMode(null);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message;
      setFormError(
        Array.isArray(msg) ? msg.join(', ') : typeof msg === 'string' ? msg : 'Could not save payment.',
      );
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ paymentId, received }: { paymentId: string; received: boolean }) =>
      api.patch(`/admin/projects/${projectId}/payments/${paymentId}/review`, { received }),
    onSuccess: invalidate,
  });

  const markReceived = useMutation({
    mutationFn: (paymentId: string) =>
      api.patch(`/admin/projects/${projectId}/payments/${paymentId}`, {
        status: 'RECEIVED',
      }),
    onSuccess: invalidate,
  });

  const pendingReview = payments.filter(needsReview);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link href={`/admin/projects/${projectId}`} className="text-muted-foreground hover:text-foreground">
            Project
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">Payments</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => openForm('received')}>
            <CheckCircle className="h-4 w-4" /> Record received
          </Button>
          <Button variant="outline" size="sm" onClick={() => openForm('invoice')}>
            <Plus className="h-4 w-4" /> Add invoice
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground max-w-2xl">
        Record money the client has already sent (advance, partial, or full). Received amounts
        increase <span className="font-medium text-foreground">Paid</span> and reduce what they
        still owe on milestones. Use <span className="font-medium text-foreground">Add invoice</span>{' '}
        only when you expect payment later.
      </p>

      {pendingReview.length > 0 && (
        <div className="rounded-lg border border-amber-800/50 bg-warning-muted/20 px-4 py-3 text-sm text-amber-200/90">
          {pendingReview.length} client payment{pendingReview.length !== 1 ? 's' : ''} awaiting
          your confirmation below.
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total Budget"
            value={formatCurrency(summary.budgetTotal, summary.currency)}
          />
          <StatCard
            label="Paid"
            value={formatCurrency(summary.totalPaid, summary.currency)}
            progress={summary.budgetTotal > 0 ? (summary.totalPaid / summary.budgetTotal) * 100 : 0}
          />
          <StatCard
            label="Pending"
            value={formatCurrency(summary.totalPending, summary.currency)}
          />
          <StatCard
            label="Remaining"
            value={formatCurrency(summary.remaining, summary.currency)}
          />
        </div>
      )}

      {formMode && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>
              {formMode === 'received' ? 'Record received payment' : 'New invoice / expected payment'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((d) => {
                if (!summary?.currency) {
                  setFormError('Project details still loading. Wait a moment and try again.');
                  return;
                }
                if (!formMode) return;
                createMutation.mutate({ data: d, mode: formMode, currency: summary.currency });
              })}
              className="grid grid-cols-2 gap-4"
            >
              {formError && (
                <p className="col-span-2 rounded-lg border border-danger/25 bg-danger-muted px-3 py-2 text-sm text-danger">
                  {formError}
                </p>
              )}
              <div className="space-y-1.5">
                <Label>{formMode === 'received' ? 'Amount received *' : 'Amount *'}</Label>
                <Input type="number" step="0.01" placeholder="0.00" {...register('amount')} />
                {summary && formMode === 'received' && (
                  <p className="text-[10px] text-muted-foreground">
                    Currently owed: {formatCurrency(summary.remaining, summary.currency)}
                  </p>
                )}
              </div>
              {formMode === 'invoice' && (
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    defaultValue="PENDING"
                    onValueChange={(v) => setValue('status', v as FormData['status'])}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['PENDING', 'OVERDUE', 'CANCELLED'].map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className={`space-y-1.5 ${formMode === 'received' ? 'col-span-2' : ''}`}>
                <Label>Description</Label>
                <Input
                  placeholder={formMode === 'received' ? 'Advance via bank transfer' : 'Initial deposit'}
                  {...register('description')}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Reference / receipt #</Label>
                <Input placeholder="TXN-001" {...register('referenceNote')} />
              </div>
              {formMode === 'invoice' && (
                <div className="space-y-1.5">
                  <Label>Due Date</Label>
                  <Input type="date" {...register('dueDate')} />
                </div>
              )}
              <div className="col-span-2 flex gap-3">
                <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
                  {createMutation.isPending
                    ? 'Saving…'
                    : formMode === 'received'
                      ? 'Record as paid'
                      : 'Save invoice'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFormMode(null);
                    setFormError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {payments.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted-foreground text-center">No payments yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider">
                  {['Description', 'Amount', 'Status', 'Submitted', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const awaiting = needsReview(p);
                  return (
                    <tr
                      key={p.id}
                      className={`border-b border-divider/50 hover:bg-muted/30 ${
                        awaiting ? 'bg-warning-muted/10' : ''
                      }`}
                    >
                      <td className="px-5 py-3">
                        <div className="text-foreground">{p.description ?? '—'}</div>
                        {awaiting && (
                          <span className="mt-1 inline-block text-[10px] font-medium uppercase tracking-wide text-warning">
                            Client submitted — confirm payment
                          </span>
                        )}
                        {p.referenceNote && (
                          <div className="mt-0.5 text-[10px] text-muted-foreground font-mono truncate max-w-xs">
                            {p.referenceNote}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3 tabular-nums font-medium text-foreground">
                        {formatCurrency(Number(p.amount), p.currency)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground text-xs whitespace-nowrap">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        {awaiting ? (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              className="h-8 text-xs"
                              disabled={reviewMutation.isPending}
                              onClick={() =>
                                reviewMutation.mutate({ paymentId: p.id, received: true })
                              }
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />
                              Received
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs border-danger/20 text-danger hover:bg-danger-muted/30"
                              disabled={reviewMutation.isPending}
                              onClick={() =>
                                reviewMutation.mutate({ paymentId: p.id, received: false })
                              }
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              Not received
                            </Button>
                          </div>
                        ) : (
                          p.status === 'PENDING' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-success hover:text-emerald-300 hover:bg-success-muted/30 h-8 text-xs"
                              onClick={() => markReceived.mutate(p.id)}
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />
                              Mark received
                            </Button>
                          )
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
