'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function DeleteConfirmButton({
  label,
  title,
  description,
  confirmLabel = 'Delete',
  onConfirm,
  isPending = false,
  className,
  size = 'sm',
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  isPending?: boolean;
  className?: string;
  size?: 'sm' | 'default';
}) {
  const [confirming, setConfirming] = useState(false);

  async function handleConfirm() {
    await onConfirm();
    setConfirming(false);
  }

  if (confirming) {
    return (
      <div
        className={cn(
          'flex flex-col gap-2 rounded-xl border border-danger/25 bg-danger-muted p-3 sm:flex-row sm:items-center',
          className,
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-danger-foreground">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={() => void handleConfirm()}
          >
            {isPending ? 'Deleting…' : confirmLabel}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="destructive"
      size={size}
      className={className}
      onClick={() => setConfirming(true)}
    >
      <Trash2 className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
