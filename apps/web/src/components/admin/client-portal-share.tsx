'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { clientPortalLoginUrl, clientPortalShareMessage } from '@/lib/portal';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function CopyButton({
  label,
  copied,
  onCopy,
}: {
  label: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onCopy}>
      {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}

export function ClientPortalShare({
  clientName,
  variant = 'success',
}: {
  clientName: string;
  variant?: 'success' | 'info';
}) {
  const loginUrl = clientPortalLoginUrl();
  const [copied, setCopied] = useState<'url' | 'all' | null>(null);

  async function handleCopy(kind: 'url' | 'all') {
    if (kind === 'url') {
      if (await copyText(loginUrl)) setCopied('url');
    } else if (await copyText(clientPortalShareMessage(clientName))) {
      setCopied('all');
    }
    setTimeout(() => setCopied(null), 2000);
  }

  const isSuccess = variant === 'success';

  return (
    <Card className={isSuccess ? 'border-success/20 bg-success-muted/10' : 'border-divider'}>
      <CardHeader>
        <CardTitle className={isSuccess ? 'text-success' : 'text-foreground'}>
          {isSuccess ? 'Share with your client' : 'Client portal access'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Tell <strong className="text-foreground">{clientName}</strong> to open the portal and sign in
          with their name — no password or token required.
        </p>

        <div className="rounded-md bg-card border border-divider px-4 py-3 space-y-2 text-sm">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Login URL</span>
            <div className="text-primary text-xs break-all mt-0.5">{loginUrl}</div>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Name to enter</span>
            <div className="text-foreground font-medium mt-0.5">{clientName}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <CopyButton label="Copy URL" copied={copied === 'url'} onCopy={() => handleCopy('url')} />
          <CopyButton
            label="Copy instructions"
            copied={copied === 'all'}
            onCopy={() => handleCopy('all')}
          />
        </div>

        <ol className="list-decimal list-inside space-y-1 text-xs text-muted-foreground">
          <li>Client opens the login URL.</li>
          <li>They type their name and click Enter dashboard.</li>
          <li>They see projects assigned to their account.</li>
        </ol>
      </CardContent>
    </Card>
  );
}
