import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-divider bg-muted text-muted-foreground',
        active: 'border-success/20 bg-success-muted text-success-foreground',
        completed: 'border-divider bg-muted text-muted-foreground',
        pending: 'border-warning/25 bg-warning-muted text-warning-foreground',
        received: 'border-success/20 bg-success-muted text-success-foreground',
        overdue: 'border-danger/20 bg-danger-muted text-danger-foreground',
        blocked: 'border-danger/20 bg-danger-muted text-danger-foreground',
        in_progress: 'border-accent/20 bg-accent-muted text-accent-foreground',
        on_hold: 'border-warning/25 bg-warning-muted text-warning-foreground',
        archived: 'border-divider bg-muted text-muted-foreground',
        done: 'border-divider bg-muted text-muted-foreground',
        todo: 'border-divider bg-muted/80 text-muted-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export type StatusVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

export function statusBadge(status: string): StatusVariant {
  return (status?.toLowerCase().replace(/ /g, '_') as StatusVariant) ?? 'default';
}

export { Badge, badgeVariants };
