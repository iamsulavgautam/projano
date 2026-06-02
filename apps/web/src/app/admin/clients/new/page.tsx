'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Client } from '@/types/api';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  company: z.string().optional(),
  phone: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function NewClientPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(null);
  const [createdClient, setCreatedClient] = useState<Client | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post<{ client: Client; accessToken: string }>('/admin/clients', data).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] });
      setToken(data.accessToken);
      setCreatedClient(data.client);
    },
  });

  if (token && createdClient) {
    return (
      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Client Created</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Copy the access token below — it will never be shown again.
          </p>
        </div>
        <Card className="border-yellow-800 bg-yellow-950/20">
          <CardHeader>
            <CardTitle className="text-yellow-400">⚠ Save this access token</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-400 mb-3">
              Share this token with <strong className="text-zinc-200">{createdClient.name}</strong> so
              they can log in. It cannot be retrieved after this page.
            </p>
            <div className="rounded-md bg-zinc-900 border border-zinc-700 px-4 py-3 font-mono text-sm text-emerald-400 break-all select-all">
              {token}
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Button variant="primary" onClick={() => router.push(`/admin/clients/${createdClient.id}`)}>
            View Client
          </Button>
          <Button variant="outline" onClick={() => router.push('/admin/clients')}>
            Back to Clients
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">New Client</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Create a client account. An access token will be generated automatically.
        </p>
      </div>

      <Card>
        <CardContent className="p-5">
          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input placeholder="Jane Smith" {...register('name')} />
              {errors.name && <p className="text-[11px] text-red-400">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" placeholder="jane@acmecorp.com" {...register('email')} />
              {errors.email && <p className="text-[11px] text-red-400">{errors.email.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Company</Label>
                <Input placeholder="Acme Corp" {...register('company')} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input placeholder="+1 555 0100" {...register('phone')} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea placeholder="Internal notes about this client…" rows={3} {...register('notes')} />
            </div>

            {mutation.error && (
              <p className="text-xs text-red-400">
                {(mutation.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Something went wrong'}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" variant="primary" disabled={mutation.isPending}>
                {mutation.isPending ? 'Creating…' : 'Create Client'}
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
