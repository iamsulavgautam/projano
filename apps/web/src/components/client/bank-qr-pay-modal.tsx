'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, X, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

export interface PayModalContext {
  projectId: string;
  milestoneId: string;
  title: string;
  amount: number;
  currency: string;
  stepLabel: string;
  mode: 'step' | 'cumulative';
}

interface PaymentSettings {
  qrImageUrl: string;
  accountName: string;
  accountDetails: string;
}

export function BankQrPayModal({
  open,
  onClose,
  context,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  context: PayModalContext | null;
  onSuccess?: () => void;
}) {
  const [sent, setSent] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['client', 'payment-settings'],
    queryFn: () => api.get<PaymentSettings>('/client/payment-settings').then((r) => r.data),
    enabled: open,
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/client/projects/${context!.projectId}/milestones/${context!.milestoneId}/pay-up-to-here`,
        { mode: context!.mode },
      ),
    onSuccess: () => {
      setSent(true);
      onSuccess?.();
    },
  });

  if (!open || !context) return null;

  const qrUrl = settings?.qrImageUrl?.startsWith('http')
    ? settings.qrImageUrl
    : settings?.qrImageUrl ?? '/bank-qr.svg';

  function handleDownloadQr() {
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = 'bank-qr.png';
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  }

  function handleClose() {
    setSent(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-foreground/40">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-divider bg-card shadow-card-hover">
        <div className="flex items-center justify-between border-b border-divider px-5 py-3.5">
          <h2 className="text-base font-semibold text-foreground">Pay {context.stepLabel}</h2>
          <button type="button" onClick={handleClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-primary-muted/40 border border-primary/15 px-4 py-3 text-center">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Amount</div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
              {formatCurrency(context.amount, context.currency)}
            </div>
            <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{context.title}</div>
          </div>

          {sent ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <CheckCircle2 className="h-11 w-11 text-success" />
              <p className="text-sm text-foreground">
                Thanks — your manager has been notified and will confirm your payment.
              </p>
              <Button variant="primary" className="w-full" onClick={handleClose}>
                Done
              </Button>
            </div>
          ) : (
            <>
              <div className="text-center space-y-3">
                <p className="text-xs text-muted-foreground">
                  Scan with your banking app, then tap the button below.
                </p>
                <div className="inline-block rounded-xl bg-white p-2.5 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt="Bank payment QR code"
                    className="h-44 w-44 object-contain"
                  />
                </div>
                {settings?.accountName && (
                  <p className="text-sm font-medium text-foreground">{settings.accountName}</p>
                )}
                {settings?.accountDetails && (
                  <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {settings.accountDetails}
                  </p>
                )}
                <Button type="button" variant="outline" size="sm" onClick={handleDownloadQr}>
                  <Download className="h-3.5 w-3.5" />
                  Download QR
                </Button>
              </div>

              <Button
                type="button"
                variant="primary"
                className="w-full"
                disabled={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
              >
                {submitMutation.isPending ? 'Sending…' : "I've paid — notify manager"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
