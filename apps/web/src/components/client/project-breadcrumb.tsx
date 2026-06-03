import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export function ProjectBreadcrumb({
  projectId,
  projectName,
  current,
}: {
  projectId: string;
  projectName?: string;
  current: string;
}) {
  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
      <Link href="/dashboard" className="hover:text-foreground">
        Projects
      </Link>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      <Link href={`/projects/${projectId}`} className="hover:text-foreground truncate max-w-[140px]">
        {projectName ?? 'Project'}
      </Link>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-foreground">{current}</span>
    </nav>
  );
}
