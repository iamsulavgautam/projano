import type { Milestone, Payment } from '@/types/api';

export function milestoneCumulativeAmounts(milestones: Milestone[]): number[] {
  return milestones.map((_, i) =>
    milestones
      .slice(0, i + 1)
      .reduce((sum, m) => sum + Number(m.allocatedAmount ?? 0), 0),
  );
}

export function sumPaymentsByStatus(
  payments: Payment[],
  status: Payment['status'],
): number {
  return payments
    .filter((p) => p.status === status)
    .reduce((sum, p) => sum + Number(p.amount), 0);
}

/** Largest milestone index whose cumulative budget is fully covered by received payments. */
export function paidThroughIndex(cumulative: number[], receivedTotal: number): number {
  let idx = -1;
  for (let i = 0; i < cumulative.length; i++) {
    if (receivedTotal + 0.005 >= cumulative[i]!) idx = i;
  }
  return idx;
}

/** Default “pay up to here” to the final step (sum of all milestone amounts). */
export function defaultPayUpToIndex(milestones: Milestone[]): number {
  return milestones.length > 0 ? milestones.length - 1 : 0;
}

/** Sum of what is still owed on each milestone (matches per-step Pay buttons). */
export function totalOutstandingAmount(
  cumulative: number[],
  receivedTotal: number,
): number {
  return cumulative.reduce(
    (sum, _, i) => sum + remainingForStep(cumulative, i, receivedTotal),
    0,
  );
}

export function remainingThroughStep(
  cumulative: number[],
  selectedIndex: number,
  receivedTotal: number,
): number {
  const target = cumulative[selectedIndex] ?? 0;
  return Math.max(0, Math.round((target - receivedTotal) * 100) / 100);
}

export function remainingForStep(
  cumulative: number[],
  stepIndex: number,
  receivedTotal: number,
): number {
  const prev = stepIndex > 0 ? cumulative[stepIndex - 1]! : 0;
  const stepTotal = (cumulative[stepIndex] ?? 0) - prev;
  const alreadyCovered = Math.max(0, receivedTotal - prev);
  return Math.max(0, Math.round((stepTotal - alreadyCovered) * 100) / 100);
}

export function isStepFullyPaid(
  cumulative: number[],
  stepIndex: number,
  receivedTotal: number,
): boolean {
  return remainingForStep(cumulative, stepIndex, receivedTotal) <= 0;
}

export function hasPendingPaymentForStep(
  payments: Payment[],
  stepNumber: number,
): boolean {
  const needle = `step ${stepNumber}`;
  return payments.some(
    (p) =>
      p.status === 'PENDING' &&
      (p.description?.toLowerCase().includes(needle) ?? false),
  );
}
