'use client';
import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Wallet, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { ProjectHeader } from '@/components/client/project-header';
import { FinancialOverview } from '@/components/client/financial-overview';
import { MilestoneStatsGrid } from '@/components/client/milestone-stats';
import { ExportProjectButton } from '@/components/client/export-project-button';
import { SectionHeader } from '@/components/ui/section-header';
import { MilestonePayTimeline } from '@/components/client/milestone-pay-timeline';
import type { ProjectSummary, Milestone, Payment } from '@/types/api';

export default function ClientProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: summary, isLoading } = useQuery({
    queryKey: ['client', 'projects', id, 'summary'],
    queryFn: () => api.get<ProjectSummary>(`/client/projects/${id}/summary`).then((r) => r.data),
  });

  const { data: milestones = [] } = useQuery({
    queryKey: ['client', 'projects', id, 'milestones'],
    queryFn: () =>
      api.get<Milestone[]>(`/client/projects/${id}/milestones`).then((r) => r.data),
    enabled: !!summary,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['client', 'projects', id, 'payments'],
    queryFn: () =>
      api.get<Payment[]>(`/client/projects/${id}/payments`).then((r) => r.data),
    enabled: !!summary,
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!summary) return <div className="text-sm text-danger">Project not found</div>;

  const { financials: f, milestoneStats: ms } = summary;

  return (
    <div className="w-full min-w-0 max-w-4xl space-y-8">
      <div className="premium-card p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <ProjectHeader
            name={summary.name}
            description={summary.description}
            status={summary.status}
            targetEndDate={summary.targetEndDate}
          />
          <ExportProjectButton
            projectId={id}
            projectName={summary.name}
            className="w-full shrink-0 sm:w-auto"
          />
        </div>
      </div>

      <FinancialOverview
        currency={summary.currency}
        budgetTotal={summary.budgetTotal}
        totalPaid={f.totalPaid}
        totalPending={f.totalPending}
        remaining={f.remaining}
        percentPaid={f.percentPaid}
      />

      <MilestoneStatsGrid
        total={ms.total}
        completed={ms.completed}
        inProgress={ms.inProgress}
        pending={ms.pending}
      />

      <section id="milestones" className="scroll-mt-6 space-y-4">
        <SectionHeader
          title="Milestones & pay"
          description="Steps already marked received show as Paid. Pay buttons only charge what you still owe."
        />
        <MilestonePayTimeline
          projectId={id}
          milestones={milestones}
          currency={summary.currency}
          totalPaidReceived={f.totalPaid}
          payments={payments}
        />
      </section>

      <Link
        href={`/projects/${id}/payments`}
        className="premium-card-hover group flex items-center justify-between gap-3 px-5 py-5"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-muted text-success">
            <Wallet className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-medium text-foreground">Payment history</div>
            <div className="text-xs text-muted-foreground">Invoices and payment status</div>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-muted-foreground" />
      </Link>
    </div>
  );
}
