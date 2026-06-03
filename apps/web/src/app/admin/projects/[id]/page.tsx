'use client';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Download, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import { DeleteConfirmButton } from '@/components/admin/delete-confirm-button';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { ProjectSummary } from '@/types/api';

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: summary, isLoading } = useQuery({
    queryKey: ['admin', 'projects', id, 'summary'],
    queryFn: () => api.get<ProjectSummary>(`/admin/projects/${id}/summary`).then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/admin/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      router.push('/admin/projects');
    },
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!summary) return <div className="text-sm text-danger">Project not found</div>;

  const { financials: f, timeTracking: t, milestoneStats: m } = summary;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link href="/admin/projects" className="hover:text-foreground">Projects</Link>
            <span>/</span>
            <span className="text-muted-foreground">{summary.name}</span>
          </div>
          <h1 className="text-xl font-bold text-foreground break-words sm:text-2xl">{summary.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 sm:gap-3">
            <Badge variant={statusBadge(summary.status)}>{summary.status}</Badge>
            <span className="text-sm text-muted-foreground">
              {summary.client.name}
              {summary.client.company && ` · ${summary.client.company}`}
            </span>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
          <Button variant="outline" size="sm" className="w-full justify-center sm:w-auto" asChild>
            <a href={`${process.env.NEXT_PUBLIC_API_URL}/admin/reports/project/${id}/pdf`} target="_blank">
              <Download className="h-3.5 w-3.5" /> PDF Report
            </a>
          </Button>
          <DeleteConfirmButton
            label="Delete project"
            title={`Delete ${summary.name}?`}
            description="This will permanently delete the project, milestones, payments, and related data. This cannot be undone."
            confirmLabel="Delete project"
            isPending={deleteMutation.isPending}
            className="w-full sm:w-auto"
            onConfirm={() => deleteMutation.mutateAsync()}
          />
        </div>
      </div>

      {/* Financial stats */}
      <div>
        <div className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Financial Summary
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total Budget"
            value={formatCurrency(summary.budgetTotal, summary.currency)}
          />
          <StatCard
            label="Amount Paid"
            value={formatCurrency(f.totalPaid, summary.currency)}
            sub={`${f.percentPaid}% of budget`}
            progress={f.percentPaid}
          />
          <StatCard
            label="Pending"
            value={formatCurrency(f.totalPending, summary.currency)}
          />
          <StatCard
            label="Remaining"
            value={formatCurrency(f.remaining, summary.currency)}
          />
        </div>
      </div>

      {/* Time + Milestones */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Time Tracking</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Budgeted</span>
              <span className="tabular-nums text-foreground">{summary.budgetedHours}h</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Actual</span>
              <span className="tabular-nums text-foreground">{t.actualHours.toFixed(1)}h</span>
            </div>
            <Progress value={Math.min(t.percentUsed, 100)} />
            <p className="text-xs text-muted-foreground">{t.percentUsed}% of budgeted hours used</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Milestones</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[
              { label: 'Completed', value: m.completed, color: 'text-muted-foreground' },
              { label: 'In Progress', value: m.inProgress, color: 'text-accent-foreground' },
              { label: 'Pending', value: m.pending, color: 'text-warning' },
              { label: 'Blocked', value: m.blocked, color: 'text-danger' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between">
                <span className="text-muted-foreground">{label}</span>
                <span className={`tabular-nums font-medium ${color}`}>{value}</span>
              </div>
            ))}
            <div className="pt-1 border-t border-divider flex justify-between font-medium">
              <span className="text-muted-foreground">Total</span>
              <span className="text-foreground tabular-nums">{m.total}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Milestones', href: `/admin/projects/${id}/milestones`, count: m.total },
          { label: 'Payments', href: `/admin/projects/${id}/payments` },
        ].map(({ label, href, count }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center justify-between rounded-lg border border-divider bg-card px-4 py-3 text-sm text-foreground hover:border-divider hover:bg-muted/50 transition-colors"
          >
            <span>{label}</span>
            <div className="flex items-center gap-1.5">
              {count !== undefined && (
                <span className="rounded-full bg-divider px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {count}
                </span>
              )}
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>

      {summary.description && (
        <Card>
          <CardHeader><CardTitle>Description</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{summary.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
