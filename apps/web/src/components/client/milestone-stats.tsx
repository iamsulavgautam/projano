import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SectionHeader } from '@/components/ui/section-header';
import { milestoneProgressPercent } from '@/lib/milestone-display';

export function MilestoneStatsGrid({
  total,
  completed,
  inProgress,
  pending,
}: {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
}) {
  const pct = milestoneProgressPercent({ total, completed });

  return (
    <section>
      <SectionHeader
        title="Milestone Progress"
        description={`${completed} of ${total} delivered · ${pct}%`}
        className="mb-4"
      />
      <div className="mb-4 rounded-xl border border-divider/80 bg-muted px-4 py-3">
        <Progress value={pct} className="h-2.5" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total', value: total, color: 'text-foreground' },
          { label: 'Completed', value: completed, color: 'text-success' },
          { label: 'In Progress', value: inProgress, color: 'text-accent-foreground' },
          { label: 'Pending', value: pending, color: 'text-warning' },
        ].map(({ label, value, color }) => (
          <Card key={label}>
            <CardContent className="p-4 text-center">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </div>
              <div className={`mt-2 text-2xl font-bold tabular-nums ${color}`}>{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
