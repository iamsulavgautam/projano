'use client';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { ProjectSummary } from '@/types/api';

export default function ClientProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: summary, isLoading } = useQuery({
    queryKey: ['client', 'projects', id, 'summary'],
    queryFn: () => api.get<ProjectSummary>(`/client/projects/${id}/summary`).then((r) => r.data),
  });

  if (isLoading) return <div className="text-sm text-zinc-500">Loading…</div>;
  if (!summary) return <div className="text-sm text-red-400">Project not found</div>;

  const { financials: f, timeTracking: t } = summary;

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">{summary.name}</h1>
        <div className="mt-1 flex items-center gap-3">
          <Badge variant={statusBadge(summary.status)}>{summary.status}</Badge>
          {summary.targetEndDate && (
            <span className="text-xs text-zinc-500">Due {formatDate(summary.targetEndDate)}</span>
          )}
        </div>
        {summary.description && (
          <p className="mt-3 text-sm text-zinc-400">{summary.description}</p>
        )}
      </div>

      {/* Financial transparency */}
      <div>
        <div className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
          Financial Overview
        </div>
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600">Total Budget</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-zinc-100">
                  {formatCurrency(summary.budgetTotal, summary.currency)}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600">Paid</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-emerald-400">
                  {formatCurrency(f.totalPaid, summary.currency)}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600">Remaining</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-zinc-300">
                  {formatCurrency(f.remaining, summary.currency)}
                </div>
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-xs text-zinc-500">
                <span>Payment progress</span>
                <span>{f.percentPaid}%</span>
              </div>
              <Progress value={f.percentPaid} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Milestone summary */}
      <div>
        <div className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
          Milestone Progress
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Total', value: summary.milestoneStats.total, color: 'text-zinc-300' },
            { label: 'Completed', value: summary.milestoneStats.completed, color: 'text-zinc-400' },
            { label: 'In Progress', value: summary.milestoneStats.inProgress, color: 'text-blue-400' },
            { label: 'Pending', value: summary.milestoneStats.pending, color: 'text-yellow-400' },
          ].map(({ label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-4 text-center">
                <div className="text-[10px] uppercase tracking-widest text-zinc-600">{label}</div>
                <div className={`mt-1 text-xl font-bold tabular-nums ${color}`}>{value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href={`/projects/${id}/milestones`}
          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors"
        >
          <span>View Milestones</span>
          <span className="text-zinc-600">→</span>
        </Link>
        <Link
          href={`/projects/${id}/payments`}
          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors"
        >
          <span>View Payments</span>
          <span className="text-zinc-600">→</span>
        </Link>
      </div>
    </div>
  );
}
