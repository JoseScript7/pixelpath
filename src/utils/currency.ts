// VISIONA — Indian Currency Formatter
// Single source of truth. Used everywhere. No $ anywhere.

export const CURRENCY = 'INR';
export const CURRENCY_SYMBOL = '₹';

const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Format amount in INR with Indian number formatting.
 * ₹1,24,500 (not ₹124,500)
 */
export function formatINR(amount: number): string {
  return formatter.format(amount);
}

/**
 * Format without the ₹ symbol (for compact display).
 * 1,24,500
 */
export function formatINRCompact(amount: number): string {
  return new Intl.NumberFormat('en-IN').format(amount);
}
