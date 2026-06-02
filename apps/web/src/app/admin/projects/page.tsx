'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, statusBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { Project } from '@/types/api';

export default function ProjectsPage() {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['admin', 'projects'],
    queryFn: () => api.get<Project[]>('/admin/projects').then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Projects</h1>
          <p className="mt-1 text-sm text-zinc-500">{projects.length} total</p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/admin/projects/new"><Plus className="h-4 w-4" /> New Project</Link>
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  {['Project', 'Client', 'Status', 'Budget', 'Target', 'Updated'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/admin/projects/${p.id}`} className="font-medium text-zinc-100 hover:text-indigo-400">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-zinc-400">{p.client?.name}</td>
                    <td className="px-5 py-3"><Badge variant={statusBadge(p.status)}>{p.status}</Badge></td>
                    <td className="px-5 py-3 text-zinc-400 tabular-nums">{formatCurrency(Number(p.budgetTotal), p.currency)}</td>
                    <td className="px-5 py-3 text-zinc-500 text-xs">{formatDate(p.targetEndDate)}</td>
                    <td className="px-5 py-3 text-zinc-500 text-xs tabular-nums">{formatDate(p.updatedAt)}</td>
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
