import type { PaymentStatus } from '@/types/api';

export type AdminPaymentFormValues = {
  amount: number;
  description?: string;
  referenceNote?: string;
  dueDate?: string;
  status: PaymentStatus;
};

/** Strip empty strings so Nest validation does not reject the request. */
export function buildAdminPaymentPayload(
  data: AdminPaymentFormValues,
  mode: 'received' | 'invoice',
  currency?: string,
) {
  const payload: {
    amount: number;
    status: PaymentStatus;
    currency?: string;
    description?: string;
    referenceNote?: string;
    dueDate?: string;
  } = {
    amount: data.amount,
    status: mode === 'received' ? 'RECEIVED' : data.status,
  };

  if (currency) payload.currency = currency;
  if (data.description?.trim()) payload.description = data.description.trim();
  if (data.referenceNote?.trim()) payload.referenceNote = data.referenceNote.trim();
  if (mode === 'invoice' && data.dueDate?.trim()) payload.dueDate = data.dueDate.trim();

  return payload;
}
