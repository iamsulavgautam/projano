'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import type { Client, Project } from '@/types/api';

const schema = z.object({
  name: z.string().min(2),
  clientId: z.string().min(1),
  description: z.string().optional(),
  budgetTotal: z.coerce.number().min(0).optional(),
  currency: z.string().default('USD'),
  budgetedHours: z.coerce.number().min(0).optional(),
  startDate: z.string().optional(),
  targetEndDate: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

function NewProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const prefilledClientId = searchParams.get('clientId') ?? '';

  const { data: clients = [] } = useQuery({
    queryKey: ['admin', 'clients'],
    queryFn: () => api.get<Client[]>('/admin/clients').then((r) => r.data),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { clientId: prefilledClientId, currency: 'USD' },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post<Project>('/admin/projects', data).then((r) => r.data),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      router.push(`/admin/projects/${project.id}`);
    },
  });

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">New Project</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create a new project for a client.</p>
      </div>

      <Card>
        <CardContent className="p-5">
          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Client *</Label>
              <Select defaultValue={prefilledClientId} onValueChange={(v) => setValue('clientId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select client…" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Project Name *</Label>
              <Input placeholder="Website Redesign" {...register('name')} />
              {errors.name && <p className="text-[11px] text-danger">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={3} placeholder="Scope and goals…" {...register('description')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Budget</Label>
                <Input type="number" step="0.01" placeholder="0.00" {...register('budgetTotal')} />
              </div>
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select defaultValue="USD" onValueChange={(v) => setValue('currency', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['USD', 'EUR', 'GBP', 'NPR', 'AUD', 'CAD'].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Budgeted Hours</Label>
              <Input type="number" step="0.5" placeholder="0" {...register('budgetedHours')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input type="date" {...register('startDate')} />
              </div>
              <div className="space-y-1.5">
                <Label>Target End Date</Label>
                <Input type="date" {...register('targetEndDate')} />
              </div>
            </div>

            {mutation.error && (
              <p className="text-xs text-danger">
                {(mutation.error as { response?: { data?: { message?: string } } }).response?.data
                  ?.message ?? 'Error creating project'}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" variant="primary" disabled={mutation.isPending}>
                {mutation.isPending ? 'Creating…' : 'Create Project'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading form…</div>}>
      <NewProjectForm />
    </Suspense>
  );
}
