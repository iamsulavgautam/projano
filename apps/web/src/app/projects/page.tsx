'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { formatCurrency, formatDate, projectStatusLabel } from '@/lib/utils';
import type { Project } from '@/types/api';

export default function ClientProjectsPage() {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['client', 'projects'],
    queryFn: () => api.get<Project[]>('/client/projects').then((r) => r.data),
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="w-full max-w-5xl space-y-8">
      <div>
        <h1 className="page-title">My Projects</h1>
        <p className="page-subtitle">
          {projects.length} project{projects.length !== 1 ? 's' : ''} — open one for milestones and payments.
        </p>
      </div>

      <div className="grid gap-4">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`}>
            <Card className="premium-card-hover cursor-pointer">
              <CardContent className="p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground break-words">{p.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {p.description ?? 'Milestones, payments & progress'}
                    </p>
                    <p className="mt-2 text-xs font-medium text-primary/90">
                      Open project →
                    </p>
                  </div>
                  <Badge variant={statusBadge(p.status)} className="w-fit shrink-0">
                    {projectStatusLabel(p.status)}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-muted-foreground">Budget</div>
                    <div className="text-foreground tabular-nums font-medium">
                      {formatCurrency(Number(p.budgetTotal), p.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Due</div>
                    <div className="text-foreground">{formatDate(p.targetEndDate)}</div>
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
