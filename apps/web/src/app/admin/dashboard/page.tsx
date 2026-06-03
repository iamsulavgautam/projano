'use client';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => api.get<DashboardStats>('/admin/projects/stats').then((r) => r.data),
  });

  const { data: clients } = useQuery({
    queryKey: ['admin', 'clients'],
    queryFn: () => api.get<unknown[]>('/admin/clients').then((r) => r.data),
  });

  if (isLoading) {
    return <div className="text-muted-foreground text-sm">Loading dashboard…</div>;
  }

  const byStatus = data?.byStatus ?? {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Command center overview</p>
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
          className="border-l-2 border-l-border"
        />
        <StatCard
          label="Total Clients"
          value={clients?.length ?? 0}
          className="border-l-2 border-l-accent"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-divider">
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Project
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Client
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Status
                </th>
                <th className="px-5 pb-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {data?.recentProjects.map((p) => (
                <tr
                  key={p.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => router.push(`/admin/projects/${p.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      router.push(`/admin/projects/${p.id}`);
                    }
                  }}
                  className="border-b border-divider/50 hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{p.client?.name}</td>
                  <td className="px-5 py-3">
                    <Badge variant={statusBadge(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground tabular-nums text-xs">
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
