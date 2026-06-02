'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, statusBadge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { Project } from '@/types/api';

interface DashboardStats {
  totalProjects: number;
  byStatus: Record<string, number>;
  recentProjects: Project[];
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => api.get<DashboardStats>('/admin/projects/stats').then((r) => r.data),
  });

  const { data: clients } = useQuery({
    queryKey: ['admin', 'clients'],
    queryFn: () => api.get<unknown[]>('/admin/clients').then((r) => r.data),
  });

  if (isLoading) {
    return <div className="text-zinc-500 text-sm">Loading dashboard…</div>;
  }

  const byStatus = data?.byStatus ?? {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">Command center overview</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Projects" value={data?.totalProjects ?? 0} />
        <StatCard
          label="Active"
          value={byStatus.ACTIVE ?? 0}
          className="border-l-2 border-l-emerald-500"
        />
        <StatCard
          label="Completed"
          value={byStatus.COMPLETED ?? 0}
          className="border-l-2 border-l-zinc-600"
        />
        <StatCard
          label="Total Clients"
          value={clients?.length ?? 0}
          className="border-l-2 border-l-indigo-600"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                  Project
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                  Client
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                  Status
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {data?.recentProjects.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="font-medium text-zinc-100 hover:text-indigo-400 transition-colors"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-zinc-400">{p.client?.name}</td>
                  <td className="px-5 py-3">
                    <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-zinc-500 tabular-nums text-xs">
                    {formatDate(p.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
