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
    <Card className={cn('transition-shadow hover:shadow-card-hover', className)}>
      <CardContent className="p-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {value}
        </div>
        {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
        {progress !== undefined && (
          <Progress value={Math.min(progress, 100)} className="mt-3 h-2" />
        )}
      </CardContent>
    </Card>
  );
}
