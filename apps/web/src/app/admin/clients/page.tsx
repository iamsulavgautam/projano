'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, User } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import type { Client } from '@/types/api';

export default function ClientsPage() {
  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['admin', 'clients'],
    queryFn: () => api.get<Client[]>('/admin/clients').then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clients</h1>
          <p className="mt-1 text-sm text-muted-foreground">{clients.length} total</p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/admin/clients/new">
            <Plus className="h-4 w-4" /> New Client
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider">
                  {['Name', 'Email', 'Company', 'Status', 'Created'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id} className="border-b border-divider/50 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/admin/clients/${c.id}`} className="flex items-center gap-2 font-medium text-foreground hover:text-primary">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-muted text-primary text-xs font-bold">
                          {c.name[0]}
                        </span>
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{c.email}</td>
                    <td className="px-5 py-3 text-muted-foreground">{c.company ?? '—'}</td>
                    <td className="px-5 py-3">
                      <Badge variant={c.isActive ? 'active' : 'archived'}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground text-xs tabular-nums">
                      {formatDate(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
