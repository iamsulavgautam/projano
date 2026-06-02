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
import { formatDate } from '@/lib/utils';
import type { Task } from '@/types/api';

const schema = z.object({
  title: z.string().min(2),
  estimatedHours: z.coerce.number().min(0).optional(),
  dueDate: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED']).default('TODO'),
});
type FormData = z.infer<typeof schema>;

const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED'];

export default function TasksPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: tasks = [] } = useQuery({
    queryKey: ['admin', 'projects', projectId, 'tasks'],
    queryFn: () =>
      api.get<Task[]>(`/admin/projects/${projectId}/tasks`).then((r) => r.data),
  });

  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'TODO' },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post(`/admin/projects/${projectId}/tasks`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'tasks'] });
      reset();
      setShowForm(false);
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/admin/projects/${projectId}/tasks/${id}`, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects', projectId, 'tasks'] }),
  });

  const byStatus = TASK_STATUSES.reduce<Record<string, Task[]>>((acc, s) => {
    acc[s] = tasks.filter((t) => t.status === s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link href={`/admin/projects/${projectId}`} className="text-zinc-500 hover:text-zinc-300">Project</Link>
          <ChevronRight className="h-4 w-4 text-zinc-600" />
          <span className="text-zinc-200">Tasks</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </div>

      {showForm && (
        <Card className="border-indigo-900/50">
          <CardHeader><CardTitle>New Task</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Title *</Label>
                <Input placeholder="Implement auth flow" {...register('title')} />
              </div>
              <div className="space-y-1.5">
                <Label>Estimated Hours</Label>
                <Input type="number" step="0.5" placeholder="0" {...register('estimatedHours')} />
              </div>
              <div className="space-y-1.5">
                <Label>Due Date</Label>
                <Input type="date" {...register('dueDate')} />
              </div>
              <div className="col-span-2 flex gap-3">
                <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>Save</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Kanban columns */}
      <div className="grid grid-cols-4 gap-4">
        {TASK_STATUSES.map((status) => (
          <div key={status} className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant={statusBadge(status)}>{status}</Badge>
              <span className="text-xs text-zinc-600">{byStatus[status].length}</span>
            </div>
            <div className="space-y-2">
              {byStatus[status].map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 p-3 space-y-2"
                >
                  <p className="text-sm text-zinc-200 font-medium leading-snug">{task.title}</p>
                  <div className="flex items-center justify-between">
                    {task.estimatedHours && (
                      <span className="text-[10px] text-zinc-600">{Number(task.estimatedHours)}h est.</span>
                    )}
                    {task.dueDate && (
                      <span className="text-[10px] text-zinc-500">{formatDate(task.dueDate)}</span>
                    )}
                  </div>
                  <Select
                    value={task.status}
                    onValueChange={(v) => updateStatus.mutate({ id: task.id, status: v })}
                  >
                    <SelectTrigger className="h-6 text-[10px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUSES.map((s) => (
                        <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
