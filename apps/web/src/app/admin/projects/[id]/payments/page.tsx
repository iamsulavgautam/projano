'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, ChevronRight, CheckCircle } from 'lucide-react';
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
}

export default function PaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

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
    defaultValues: { status: 'PENDING' },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/admin/projects/${projectId}/payments`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'payments'] });
      reset();
      setShowForm(false);
    },
  });

  const markReceived = useMutation({
    mutationFn: (paymentId: string) =>
      api.patch(`/admin/projects/${projectId}/payments/${paymentId}`, {
        status: 'RECEIVED',
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'payments'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link href={`/admin/projects/${projectId}`} className="text-zinc-500 hover:text-zinc-300">
            Project
          </Link>
          <ChevronRight className="h-4 w-4 text-zinc-600" />
          <span className="text-zinc-200">Payments</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Add Payment
        </Button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Budget" value={formatCurrency(summary.budgetTotal)} />
          <StatCard
            label="Paid"
            value={formatCurrency(summary.totalPaid)}
            progress={summary.budgetTotal > 0 ? (summary.totalPaid / summary.budgetTotal) * 100 : 0}
          />
          <StatCard label="Pending" value={formatCurrency(summary.totalPending)} />
          <StatCard label="Remaining" value={formatCurrency(summary.remaining)} />
        </div>
      )}

      {showForm && (
        <Card className="border-indigo-900/50">
          <CardHeader><CardTitle>New Payment Record</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Amount *</Label>
                <Input type="number" step="0.01" placeholder="0.00" {...register('amount')} />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select defaultValue="PENDING" onValueChange={(v) => setValue('status', v as FormData['status'])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['PENDING', 'RECEIVED', 'OVERDUE', 'CANCELLED'].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Input placeholder="Initial deposit" {...register('description')} />
              </div>
              <div className="space-y-1.5">
                <Label>Reference / Invoice #</Label>
                <Input placeholder="INV-001" {...register('referenceNote')} />
              </div>
              <div className="space-y-1.5">
                <Label>Due Date</Label>
                <Input type="date" {...register('dueDate')} />
              </div>
              <div className="col-span-2 flex gap-3">
                <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving…' : 'Save'}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800">
                {['Description', 'Amount', 'Status', 'Due', 'Ref', ''].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                  <td className="px-5 py-3 text-zinc-300">{p.description ?? '—'}</td>
                  <td className="px-5 py-3 tabular-nums font-medium text-zinc-100">
                    {formatCurrency(Number(p.amount), p.currency)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-zinc-500 text-xs">{formatDate(p.dueDate)}</td>
                  <td className="px-5 py-3 text-zinc-500 text-xs font-mono">{p.referenceNote ?? '—'}</td>
                  <td className="px-5 py-3">
                    {p.status === 'PENDING' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/30 h-7 text-xs"
                        onClick={() => markReceived.mutate(p.id)}
                      >
                        <CheckCircle className="h-3.5 w-3.5 mr-1" />
                        Mark Received
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
