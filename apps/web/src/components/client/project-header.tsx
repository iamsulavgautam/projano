import { Badge, statusBadge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDate, projectStatusLabel } from '@/lib/utils';
import type { ProjectStatus } from '@/types/api';

export function ProjectHeader({
  name,
  description,
  status,
  targetEndDate,
  compact = false,
}: {
  name: string;
  description?: string | null;
  status: ProjectStatus | string;
  targetEndDate?: string | null;
  compact?: boolean;
}) {
  return (
    <div className={cn('min-w-0', compact ? 'space-y-2' : 'space-y-3')}>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-3">
        <h1
          className={cn(
            'font-bold text-foreground break-words',
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl',
          )}
        >
          {name}
        </h1>
        <Badge variant={statusBadge(status)} className="w-fit shrink-0">
          {projectStatusLabel(status)}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {targetEndDate && (
          <span>
            Due <span className="text-foreground">{formatDate(targetEndDate)}</span>
          </span>
        )}
      </div>
      {description && !compact && (
        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">{description}</p>
      )}
    </div>
  );
}
