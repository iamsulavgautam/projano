'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { DashboardOverview } from '@/components/client/dashboard-overview';
import { PageHeader } from '@/components/ui/section-header';
import { formatCurrency, formatDate, projectStatusLabel } from '@/lib/utils';
import type { ClientDashboardOverview, Project } from '@/types/api';

export default function ClientDashboardPage() {
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['client', 'dashboard', 'overview'],
    queryFn: () =>
      api.get<ClientDashboardOverview>('/client/projects/dashboard/overview').then((r) => r.data),
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['client', 'projects'],
    queryFn: () => api.get<Project[]>('/client/projects').then((r) => r.data),
  });

  if (overviewLoading || projectsLoading) {
    return <div className="text-sm text-muted-foreground">Loading dashboard…</div>;
  }

  return (
    <div className="w-full max-w-5xl space-y-10">
      <PageHeader
        title="Dashboard"
        description="Your projects at a glance — open any project for milestones and payments."
      />

      {overview && <DashboardOverview overview={overview} />}

      <section className="space-y-4">
        <h2 className="section-label">Your projects</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground rounded-xl border border-dashed border-divider px-6 py-10 text-center">
            No projects assigned yet. Your project manager will add them here.
          </p>
        ) : (
          <div className="grid gap-4">
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`}>
                <Card className="premium-card-hover cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground break-words">{p.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {p.description ?? 'Milestones, payments & progress'}
                        </p>
                        <p className="mt-2 text-xs font-medium text-primary/90">
                          View full project →
                        </p>
                      </div>
                      <Badge variant={statusBadge(p.status)} className="w-fit shrink-0">
                        {projectStatusLabel(p.status)}
                      </Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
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
        )}
      </section>
    </div>
  );
}
