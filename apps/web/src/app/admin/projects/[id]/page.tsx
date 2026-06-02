'use client';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ExternalLink, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { ProjectSummary } from '@/types/api';

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: summary, isLoading } = useQuery({
    queryKey: ['admin', 'projects', id, 'summary'],
    queryFn: () => api.get<ProjectSummary>(`/admin/projects/${id}/summary`).then((r) => r.data),
  });

  if (isLoading) return <div className="text-sm text-zinc-500">Loading…</div>;
  if (!summary) return <div className="text-sm text-red-400">Project not found</div>;

  const { financials: f, timeTracking: t, milestoneStats: m, taskStats: tk } = summary;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
            <Link href="/admin/projects" className="hover:text-zinc-300">Projects</Link>
            <span>/</span>
            <span className="text-zinc-400">{summary.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-100">{summary.name}</h1>
          <div className="mt-1 flex items-center gap-3">
            <Badge variant={statusBadge(summary.status)}>{summary.status}</Badge>
            <span className="text-sm text-zinc-500">
              {summary.client.name}
              {summary.client.company && ` · ${summary.client.company}`}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={`${process.env.NEXT_PUBLIC_API_URL}/admin/reports/project/${id}/pdf`} target="_blank">
              <Download className="h-3.5 w-3.5" /> PDF Report
            </a>
          </Button>
        </div>
      </div>

      {/* Financial stats */}
      <div>
        <div className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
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
              <span className="text-zinc-500">Budgeted</span>
              <span className="tabular-nums text-zinc-300">{summary.budgetedHours}h</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Actual</span>
              <span className="tabular-nums text-zinc-300">{t.actualHours.toFixed(1)}h</span>
            </div>
            <Progress value={Math.min(t.percentUsed, 100)} />
            <p className="text-xs text-zinc-500">{t.percentUsed}% of budgeted hours used</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Milestones</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[
              { label: 'Completed', value: m.completed, color: 'text-zinc-400' },
              { label: 'In Progress', value: m.inProgress, color: 'text-blue-400' },
              { label: 'Pending', value: m.pending, color: 'text-yellow-400' },
              { label: 'Blocked', value: m.blocked, color: 'text-red-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between">
                <span className="text-zinc-500">{label}</span>
                <span className={`tabular-nums font-medium ${color}`}>{value}</span>
              </div>
            ))}
            <div className="pt-1 border-t border-zinc-800 flex justify-between font-medium">
              <span className="text-zinc-400">Total</span>
              <span className="text-zinc-300 tabular-nums">{m.total}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Milestones', href: `/admin/projects/${id}/milestones`, count: m.total },
          { label: 'Tasks', href: `/admin/projects/${id}/tasks`, count: tk.total },
          { label: 'Payments', href: `/admin/projects/${id}/payments` },
          { label: 'Activity', href: `/admin/projects/${id}/milestones` },
        ].map(({ label, href, count }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors"
          >
            <span>{label}</span>
            <div className="flex items-center gap-1.5">
              {count !== undefined && (
                <span className="rounded-full bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                  {count}
                </span>
              )}
              <ExternalLink className="h-3 w-3 text-zinc-600" />
            </div>
          </Link>
        ))}
      </div>

      {summary.description && (
        <Card>
          <CardHeader><CardTitle>Description</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-400 whitespace-pre-wrap">{summary.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
