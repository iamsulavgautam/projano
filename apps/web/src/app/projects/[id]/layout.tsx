import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function ProjectDetailLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full min-w-0">
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
      >
        <ChevronLeft className="h-4 w-4" />
        All projects
      </Link>
      {children}
    </div>
  );
}
