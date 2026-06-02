'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, ChevronRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Milestone } from '@/types/api';

const schema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  allocatedAmount: z.coerce.number().min(0).optional(),
  dueDate: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function MilestonesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: milestones = [] } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'milestones'],
    queryFn: () =>
      api.get<Milestone[]>(`/admin/projects/${projectId}/milestones`).then((r) => r.data),
  });

  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/admin/projects/${projectId}/milestones`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'milestones'] });
      reset();
      setShowForm(false);
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/admin/projects/${projectId}/milestones/${id}`, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'milestones'] }),
  });

  const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link href={`/admin/projects/${projectId}`} className="text-zinc-500 hover:text-zinc-300">
            Project
          </Link>
          <ChevronRight className="h-4 w-4 text-zinc-600" />
          <span className="text-zinc-200">Milestones</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Add Milestone
        </Button>
      </div>

      {showForm && (
        <Card className="border-indigo-900/50">
          <CardHeader><CardTitle>New Milestone</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Title *</Label>
                <Input placeholder="Design Phase" {...register('title')} />
              </div>
              <div className="space-y-1.5">
                <Label>Allocated Budget</Label>
                <Input type="number" step="0.01" placeholder="0.00" {...register('allocatedAmount')} />
              </div>
              <div className="space-y-1.5">
                <Label>Due Date</Label>
                <Input type="date" {...register('dueDate')} />
              </div>
              <div className="col-span-2 flex gap-3">
                <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving…' : 'Save'}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {milestones.map((m, i) => (
          <div
            key={m.id}
            className="flex items-center gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
          >
            <span className="text-[10px] font-bold text-zinc-600 tabular-nums w-4">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-zinc-100 text-sm">{m.title}</span>
                {m.allocatedAmount && (
                  <span className="text-xs text-zinc-500">{formatCurrency(Number(m.allocatedAmount))}</span>
                )}
              </div>
              {m.dueDate && (
                <div className="text-xs text-zinc-500 mt-0.5">Due {formatDate(m.dueDate)}</div>
              )}
            </div>
            <Select
              value={m.status}
              onValueChange={(v) => updateStatus.mutate({ id: m.id, status: v })}
            >
              <SelectTrigger className="w-36 h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant={statusBadge(m.status)} className="shrink-0">{m.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
