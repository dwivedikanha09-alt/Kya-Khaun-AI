export type EconomyMode = 'chai-samosa' | 'inr';

export const CHAI_UNIT_INR = 15;
export const SAMOSA_UNIT_INR = 20;

export function toChaiCount(inr: number): number {
  return Math.max(1, Math.round(inr / CHAI_UNIT_INR));
}

export function toSamosaCount(inr: number): number {
  return Math.max(1, Math.round(inr / SAMOSA_UNIT_INR));
}

export function formatPrice(inr: number, mode: EconomyMode): string {
  if (mode === 'inr') return `₹${inr}`;
  const samosas = toSamosaCount(inr);
  const chai = toChaiCount(inr);
  return `${samosas} Samosa${samosas === 1 ? '' : 's'} / ${chai} Chai`;
}

export function formatCompactPrice(inr: number, mode: EconomyMode): string {
  if (mode === 'inr') return `₹${inr}`;
  const samosas = toSamosaCount(inr);
  return `🥟 ${samosas} Samosa${samosas === 1 ? '' : 's'}`;
}
