'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDays } from '@/lib/utils';
import { milestoneDurationLine } from '@/lib/milestone-display';
import type { Milestone, ProjectSummary } from '@/types/api';

const schema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  allocatedAmount: z.coerce.number().min(0).optional(),
  estimatedDays: z.coerce.number().int().min(1).optional(),
});
type FormData = z.infer<typeof schema>;

export default function MilestonesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [actualDaysInput, setActualDaysInput] = useState('');
  const [editActualDays, setEditActualDays] = useState('');

  const { data: milestones = [] } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'milestones'],
    queryFn: () =>
      api.get<Milestone[]>(`/admin/projects/${projectId}/milestones`).then((r) => r.data),
  });

  const { data: summary } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'summary'],
    queryFn: () =>
      api.get<ProjectSummary>(`/admin/projects/${projectId}/summary`).then((r) => r.data),
  });

  const currency = summary?.currency ?? 'USD';

  const invalidateMilestones = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'milestones'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'summary'] });
  };

  const { register, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/admin/projects/${projectId}/milestones`, data),
    onSuccess: () => {
      invalidateMilestones();
      reset();
      setShowForm(false);
    },
  });

  const editMutation = useMutation({
    mutationFn: ({
      id,
      data,
      actualDays,
    }: {
      id: string;
      data: FormData;
      actualDays?: number;
    }) =>
      api.patch(`/admin/projects/${projectId}/milestones/${id}`, {
        title: data.title,
        description: data.description || undefined,
        allocatedAmount: data.allocatedAmount,
        estimatedDays: data.estimatedDays,
        ...(actualDays !== undefined ? { actualDays } : {}),
      }),
    onSuccess: () => {
      invalidateMilestones();
      setEditingId(null);
      resetEdit();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/admin/projects/${projectId}/milestones/${id}`),
    onSuccess: () => {
      invalidateMilestones();
      setDeletingId(null);
    },
  });

  const updateMilestone = useMutation({
    mutationFn: ({
      id,
      status,
      actualDays,
    }: {
      id: string;
      status: string;
      actualDays?: number;
    }) =>
      api.patch(`/admin/projects/${projectId}/milestones/${id}`, {
        status,
        ...(actualDays !== undefined ? { actualDays } : {}),
      }),
    onSuccess: () => {
      invalidateMilestones();
      setCompletingId(null);
      setActualDaysInput('');
    },
  });

  const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'];

  function handleStatusChange(m: Milestone, status: string) {
    setEditingId(null);
    setDeletingId(null);
    if (status === 'COMPLETED') {
      setCompletingId(m.id);
      setActualDaysInput(m.actualDays?.toString() ?? m.estimatedDays?.toString() ?? '');
      return;
    }
    updateMilestone.mutate({ id: m.id, status });
  }

  function confirmComplete(m: Milestone) {
    const days = parseInt(actualDaysInput, 10);
    if (!days || days < 1) return;
    updateMilestone.mutate({ id: m.id, status: 'COMPLETED', actualDays: days });
  }

  function startEdit(m: Milestone) {
    setEditingId(m.id);
    setDeletingId(null);
    setCompletingId(null);
    setEditActualDays(m.actualDays?.toString() ?? m.estimatedDays?.toString() ?? '');
    resetEdit({
      title: m.title,
      description: m.description ?? '',
      allocatedAmount: m.allocatedAmount ? Number(m.allocatedAmount) : undefined,
      estimatedDays: m.estimatedDays ?? undefined,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditActualDays('');
    resetEdit();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link href={`/admin/projects/${projectId}`} className="text-muted-foreground hover:text-foreground">
            Project
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">Milestones</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Add Milestone
        </Button>
      </div>

      <p className="text-xs text-muted-foreground max-w-xl">
        Set how many days each step should take. When you mark a step delivered, enter how many days
        it actually took — clients see this instead of raw dates.
      </p>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle>New Milestone</CardTitle></CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((d) => createMutation.mutate(d))}
              className="grid grid-cols-2 gap-4"
            >
              <div className="col-span-2 space-y-1.5">
                <Label>Title *</Label>
                <Input placeholder="Design & wireframes" {...register('title')} />
              </div>
              <div className="space-y-1.5">
                <Label>Allocated budget</Label>
                <Input type="number" step="0.01" placeholder="0.00" {...register('allocatedAmount')} />
              </div>
              <div className="space-y-1.5">
                <Label>Estimated days *</Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="e.g. 7"
                  {...register('estimatedDays')}
                />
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
            className="rounded-lg border border-divider bg-card px-4 py-3 space-y-3"
          >
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-bold text-muted-foreground tabular-nums w-4">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-foreground text-sm">{m.title}</span>
                  {m.allocatedAmount && (
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(Number(m.allocatedAmount), currency)}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {milestoneDurationLine(m) ||
                    (m.estimatedDays
                      ? `Planned: ${formatDays(m.estimatedDays)}`
                      : 'No duration set')}
                </div>
              </div>
              <Select value={m.status} onValueChange={(v) => handleStatusChange(m, v)}>
                <SelectTrigger className="w-36 h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  aria-label={`Edit ${m.title}`}
                  onClick={() => startEdit(m)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-danger hover:bg-danger-muted hover:text-danger"
                  aria-label={`Delete ${m.title}`}
                  onClick={() => {
                    setDeletingId(m.id);
                    setEditingId(null);
                    setCompletingId(null);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {editingId === m.id && (
              <form
                onSubmit={handleEditSubmit((d) => {
                  const days =
                    m.status === 'COMPLETED' ? parseInt(editActualDays, 10) : undefined;
                  editMutation.mutate({
                    id: m.id,
                    data: d,
                    actualDays: days && days >= 1 ? days : undefined,
                  });
                })}
                className="ml-8 grid grid-cols-2 gap-3 rounded-md border border-divider bg-inset p-3"
              >
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">Title *</Label>
                  <Input className="h-8 text-sm" {...registerEdit('title')} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Allocated budget</Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-8 text-sm"
                    {...registerEdit('allocatedAmount')}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Estimated days</Label>
                  <Input
                    type="number"
                    min={1}
                    className="h-8 text-sm"
                    {...registerEdit('estimatedDays')}
                  />
                </div>
                {m.status === 'COMPLETED' && (
                  <div className="space-y-1">
                    <Label className="text-xs">Delivered in (days)</Label>
                    <Input
                      type="number"
                      min={1}
                      className="h-8 text-sm"
                      value={editActualDays}
                      onChange={(e) => setEditActualDays(e.target.value)}
                      placeholder={m.estimatedDays?.toString() ?? '7'}
                    />
                  </div>
                )}
                <div className="col-span-2 flex gap-2">
                  <Button type="submit" variant="primary" size="sm" disabled={editMutation.isPending}>
                    {editMutation.isPending ? 'Saving…' : 'Save changes'}
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={cancelEdit}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {deletingId === m.id && (
              <div className="ml-8 flex flex-wrap items-center gap-3 rounded-md border border-danger/25 bg-danger-muted p-3">
                <p className="text-sm text-foreground min-w-0 flex-1">
                  Delete <span className="font-medium">“{m.title}”</span>? This cannot be undone.
                </p>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(m.id)}
                >
                  {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => setDeletingId(null)}
                >
                  Cancel
                </Button>
              </div>
            )}

            {completingId === m.id && (
              <div className="ml-8 flex flex-wrap items-end gap-3 rounded-md border border-success/20/40 bg-success-muted p-3">
                <div className="space-y-1">
                  <Label className="text-xs">Completed in (days) *</Label>
                  <Input
                    type="number"
                    min={1}
                    className="h-8 w-24 text-xs"
                    value={actualDaysInput}
                    onChange={(e) => setActualDaysInput(e.target.value)}
                    placeholder={m.estimatedDays?.toString() ?? '7'}
                  />
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={updateMilestone.isPending}
                  onClick={() => confirmComplete(m)}
                >
                  Mark delivered
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setCompletingId(null)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
