'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api, getToken } from '@/lib/api';
import { cn } from '@/lib/utils';

export function ExportProjectButton({
  projectId,
  projectName,
  className,
}: {
  projectId: string;
  projectName: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const token = getToken();
      const res = await api.get(`/client/projects/${projectId}/export/pdf`, {
        responseType: 'blob',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const blob = res.data as Blob;
      if (blob.type.includes('json')) {
        const text = await blob.text();
        const err = JSON.parse(text) as { message?: string };
        throw new Error(err.message ?? 'Export failed');
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectName.replace(/\s+/g, '-').toLowerCase()}-report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Export failed';
      alert(`Could not download PDF. ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={loading}
      className={cn('justify-center', className)}
    >
      <Download className="h-4 w-4" />
      {loading ? 'Preparing PDF…' : 'Export project (PDF)'}
    </Button>
  );
}
