'use client';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { Badge, statusBadge } from '@/components/ui/badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Milestone } from '@/types/api';

export default function ClientMilestonesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);

  const { data: milestones = [] } = useQuery({
    queryKey: ['client', 'projects', projectId, 'milestones'],
    queryFn: () =>
      api.get<Milestone[]>(`/client/projects/${projectId}/milestones`).then((r) => r.data),
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-2 text-sm">
        <Link href={`/projects/${projectId}`} className="text-zinc-500 hover:text-zinc-300">Project</Link>
        <ChevronRight className="h-4 w-4 text-zinc-600" />
        <span className="text-zinc-200">Milestones</span>
      </div>

      <h1 className="text-xl font-bold text-zinc-100">Project Milestones</h1>

      <div className="space-y-2">
        {milestones.map((m, i) => (
          <div
            key={m.id}
            className="flex items-center gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
          >
            <span className="text-[10px] font-bold text-zinc-600 tabular-nums w-4">{i + 1}</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-200">{m.title}</span>
                {m.allocatedAmount && (
                  <span className="text-xs text-zinc-500">{formatCurrency(Number(m.allocatedAmount))}</span>
                )}
              </div>
              {m.dueDate && (
                <div className="text-xs text-zinc-500 mt-0.5">Due {formatDate(m.dueDate)}</div>
              )}
            </div>
            <Badge variant={statusBadge(m.status)}>{m.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
