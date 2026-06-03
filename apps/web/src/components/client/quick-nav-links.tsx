import Link from 'next/link';
import { ArrowRight, Flag, Wallet } from 'lucide-react';

export function QuickNavLinks({ projectId }: { projectId: string }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Link
        href={`/projects/${projectId}/milestones`}
        className="group flex items-center justify-between rounded-xl border border-divider bg-card px-5 py-4 transition-colors hover:border-primary/30 hover:bg-primary-muted"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-muted text-primary">
            <Flag className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-medium text-foreground">View Milestones</div>
            <div className="text-xs text-muted-foreground">Delivery steps & timelines</div>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
      <Link
        href={`/projects/${projectId}/payments`}
        className="group flex items-center justify-between rounded-xl border border-divider bg-card px-5 py-4 transition-colors hover:border-success/20 hover:bg-success-muted/10"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-muted text-success">
            <Wallet className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-medium text-foreground">View Payments</div>
            <div className="text-xs text-muted-foreground">Budget, invoices & status</div>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-success" />
      </Link>
    </div>
  );
}
