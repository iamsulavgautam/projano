'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Project } from '@/types/api';

export default function ClientDashboardPage() {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['client', 'projects'],
    queryFn: () => api.get<Project[]>('/client/projects').then((r) => r.data),
  });

  if (isLoading) return <div className="text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">My Projects</h1>
        <p className="mt-1 text-sm text-zinc-500">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`}>
            <Card className="hover:border-zinc-700 transition-colors cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-zinc-100">{p.name}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">{p.description ?? 'No description'}</p>
                  </div>
                  <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-zinc-600">Budget</div>
                    <div className="text-zinc-300 tabular-nums font-medium">
                      {formatCurrency(Number(p.budgetTotal), p.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-600">Target</div>
                    <div className="text-zinc-300">{formatDate(p.targetEndDate)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
