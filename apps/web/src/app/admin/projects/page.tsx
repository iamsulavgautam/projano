'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Project } from '@/types/api';

export default function ProjectsPage() {
  const router = useRouter();
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['admin', 'projects'],
    queryFn: () => api.get<Project[]>('/admin/projects').then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">{projects.length} total</p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/admin/projects/new"><Plus className="h-4 w-4" /> New Project</Link>
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider">
                  {['Project', 'Client', 'Status', 'Budget', 'Target', 'Updated'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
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
                    <td className="px-5 py-3"><Badge variant={statusBadge(p.status)}>{p.status}</Badge></td>
                    <td className="px-5 py-3 text-muted-foreground tabular-nums">{formatCurrency(Number(p.budgetTotal), p.currency)}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{formatDate(p.targetEndDate)}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs tabular-nums">{formatDate(p.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
