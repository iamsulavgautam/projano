'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { use } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import type { Client, Project } from '@/types/api';

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: client } = useQuery({
    queryKey: ['admin', 'clients', id],
    queryFn: () => api.get<Client>(`/admin/clients/${id}`).then((r) => r.data),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['admin', 'projects', { clientId: id }],
    queryFn: () =>
      api.get<Project[]>(`/admin/projects?clientId=${id}`).then((r) => r.data),
  });

  const regenMutation = useMutation({
    mutationFn: () =>
      api.post<{ client: Client; accessToken: string }>(`/admin/clients/${id}/regenerate-token`).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients', id] });
      alert(`New token (save immediately):\n\n${data.accessToken}`);
    },
  });

  if (!client) return <div className="text-zinc-500 text-sm">Loading…</div>;

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-950 text-indigo-400 text-lg font-bold">
              {client.name[0]}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-zinc-100">{client.name}</h1>
              <p className="text-sm text-zinc-500">{client.company ?? client.email}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm('Regenerate access token? The old token will stop working immediately.')) {
                regenMutation.mutate();
              }
            }}
          >
            Regenerate Token
          </Button>
          <Button variant="primary" size="sm" asChild>
            <Link href={`/admin/projects/new?clientId=${id}`}>New Project</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 text-sm">
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">Email</div>
            <div className="mt-1 text-zinc-200">{client.email}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">Phone</div>
            <div className="mt-1 text-zinc-200">{client.phone ?? '—'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">Token hint</div>
            <div className="mt-1 font-mono text-zinc-400">…{client.accessTokenHint}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">Member since</div>
            <div className="mt-1 text-zinc-200">{formatDate(client.createdAt)}</div>
          </CardContent>
        </Card>
      </div>

      {client.notes && (
        <Card>
          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-zinc-400 whitespace-pre-wrap">{client.notes}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Projects ({projects.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {projects.length === 0 ? (
            <p className="px-5 py-4 text-sm text-zinc-500">No projects yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  {['Project', 'Status', 'Budget', 'Target Date'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="px-5 py-3">
                      <Link href={`/admin/projects/${p.id}`} className="text-zinc-100 hover:text-indigo-400">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3"><Badge variant={statusBadge(p.status)}>{p.status}</Badge></td>
                    <td className="px-5 py-3 text-zinc-400 tabular-nums">{p.currency} {Number(p.budgetTotal).toLocaleString()}</td>
                    <td className="px-5 py-3 text-zinc-500 text-xs">{formatDate(p.targetEndDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
