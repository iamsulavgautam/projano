import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-zinc-700 bg-zinc-800 text-zinc-300',
        active: 'border-emerald-800 bg-emerald-950 text-emerald-400',
        completed: 'border-zinc-700 bg-zinc-800 text-zinc-400',
        pending: 'border-yellow-800 bg-yellow-950 text-yellow-400',
        received: 'border-emerald-800 bg-emerald-950 text-emerald-400',
        overdue: 'border-red-800 bg-red-950 text-red-400',
        blocked: 'border-red-800 bg-red-950 text-red-400',
        in_progress: 'border-blue-800 bg-blue-950 text-blue-400',
        on_hold: 'border-orange-800 bg-orange-950 text-orange-400',
        archived: 'border-zinc-700 bg-zinc-800 text-zinc-500',
        done: 'border-zinc-700 bg-zinc-800 text-zinc-400',
        todo: 'border-zinc-700 bg-zinc-800/50 text-zinc-500',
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
