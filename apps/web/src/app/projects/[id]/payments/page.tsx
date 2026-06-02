'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight, SendHorizontal } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Payment } from '@/types/api';

const schema = z.object({
  message: z.string().optional(),
  transactionReference: z.string().optional(),
});
type NotifyFormData = z.infer<typeof schema>;

export default function ClientPaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [notifyingId, setNotifyingId] = useState<string | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(new Set());

  const { data: payments = [] } = useQuery({
    queryKey: ['client', 'projects', projectId, 'payments'],
    queryFn: () =>
      api.get<Payment[]>(`/client/projects/${projectId}/payments`).then((r) => r.data),
  });

  const { register, handleSubmit, reset } = useForm<NotifyFormData>({
    resolver: zodResolver(schema),
  });

  const notifyMutation = useMutation({
    mutationFn: ({ paymentId, data }: { paymentId: string; data: NotifyFormData }) =>
      api.post(`/client/projects/${projectId}/payments/${paymentId}/notify`, data),
    onSuccess: (_, vars) => {
      setNotifiedIds((prev) => new Set(prev).add(vars.paymentId));
      setNotifyingId(null);
      reset();
    },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-2 text-sm">
        <Link href={`/projects/${projectId}`} className="text-zinc-500 hover:text-zinc-300">Project</Link>
        <ChevronRight className="h-4 w-4 text-zinc-600" />
        <span className="text-zinc-200">Payments</span>
      </div>

      <h1 className="text-xl font-bold text-zinc-100">Payment History</h1>

      <div className="space-y-3">
        {payments.map((p) => (
          <Card key={p.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold tabular-nums text-zinc-100">
                      {formatCurrency(Number(p.amount), p.currency)}
                    </span>
                    <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                  </div>
                  {p.description && (
                    <p className="text-xs text-zinc-500 mt-0.5">{p.description}</p>
                  )}
                  <div className="mt-1 flex gap-3 text-xs text-zinc-600">
                    {p.dueDate && <span>Due {formatDate(p.dueDate)}</span>}
                    {p.receivedAt && <span>Received {formatDate(p.receivedAt)}</span>}
                  </div>
                </div>

                {/* Client can notify for PENDING payments they haven't already notified */}
                {p.status === 'PENDING' && !notifiedIds.has(p.id) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 text-xs"
                    onClick={() => setNotifyingId(notifyingId === p.id ? null : p.id)}
                  >
                    <SendHorizontal className="h-3.5 w-3.5" />
                    I&apos;ve Paid
                  </Button>
                )}
                {notifiedIds.has(p.id) && (
                  <span className="text-xs text-emerald-400 shrink-0">Notification sent ✓</span>
                )}
              </div>

              {notifyingId === p.id && (
                <form
                  onSubmit={handleSubmit((data) => notifyMutation.mutate({ paymentId: p.id, data }))}
                  className="mt-4 space-y-3 border-t border-zinc-800 pt-4"
                >
                  <p className="text-xs text-zinc-400">
                    Let your project manager know you've sent this payment. They'll verify and update the status.
                  </p>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Transaction Reference (optional)</Label>
                    <Input
                      placeholder="Bank ref, txn ID…"
                      className="h-8 text-xs"
                      {...register('transactionReference')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Message (optional)</Label>
                    <Textarea
                      rows={2}
                      placeholder="Any additional details…"
                      className="text-xs"
                      {...register('message')}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" variant="primary" size="sm" disabled={notifyMutation.isPending}>
                      {notifyMutation.isPending ? 'Sending…' : 'Send Notification'}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setNotifyingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
