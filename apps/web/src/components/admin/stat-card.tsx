import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  progress?: number;
  className?: string;
}

export function StatCard({ label, value, sub, progress, className }: StatCardProps) {
  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
          {label}
        </div>
        <div className="mt-1 text-2xl font-bold tabular-nums text-zinc-100">{value}</div>
        {sub && <div className="mt-0.5 text-xs text-zinc-500">{sub}</div>}
        {progress !== undefined && (
          <Progress value={Math.min(progress, 100)} className="mt-2 h-1" />
        )}
      </CardContent>
    </Card>
  );
}
