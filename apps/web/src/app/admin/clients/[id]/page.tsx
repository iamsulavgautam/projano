'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { DeleteConfirmButton } from '@/components/admin/delete-confirm-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ClientPortalShare } from '@/components/admin/client-portal-share';
import { formatDate } from '@/lib/utils';
import type { Client, Project } from '@/types/api';

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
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

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/admin/clients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      router.push('/admin/clients');
    },
  });

  if (!client) return <div className="text-muted-foreground text-sm">Loading…</div>;

  const projectWarning =
    projects.length > 0
      ? `This will permanently delete ${client.name} and all ${projects.length} project(s), including milestones and payments.`
      : `This will permanently delete ${client.name}. This cannot be undone.`;

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-muted text-primary text-lg font-bold">
              {client.name[0]}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{client.name}</h1>
              <p className="text-sm text-muted-foreground">{client.company ?? client.email}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" asChild>
            <Link href={`/admin/projects/new?clientId=${id}`}>New Project</Link>
          </Button>
          <DeleteConfirmButton
            label="Delete client"
            title={`Delete ${client.name}?`}
            description={projectWarning}
            confirmLabel="Delete client"
            isPending={deleteMutation.isPending}
            onConfirm={() => deleteMutation.mutateAsync()}
          />
        </div>
      </div>

      <ClientPortalShare clientName={client.name} variant="info" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 text-sm">
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Email</div>
            <div className="mt-1 text-foreground">{client.email}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Phone</div>
            <div className="mt-1 text-foreground">{client.phone ?? '—'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Member since</div>
            <div className="mt-1 text-foreground">{formatDate(client.createdAt)}</div>
          </CardContent>
        </Card>
      </div>

      {client.notes && (
        <Card>
          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{client.notes}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Projects ({projects.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {projects.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground">No projects yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider">
                  {['Project', 'Status', 'Budget', 'Target Date'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr
                    key={p.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => router.push(`/admin/projects/${p.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/admin/projects/${p.id}`);
                      }
                    }}
                    className="border-b border-divider/50 hover:bg-muted/30 cursor-pointer"
                  >
                    <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                    <td className="px-5 py-3"><Badge variant={statusBadge(p.status)}>{p.status}</Badge></td>
                    <td className="px-5 py-3 text-muted-foreground tabular-nums">{p.currency} {Number(p.budgetTotal).toLocaleString()}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{formatDate(p.targetEndDate)}</td>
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
