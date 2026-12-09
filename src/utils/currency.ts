import { CurrencyCode } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; locale: string }
> = {
  INR: { symbol: '₹', label: 'Indian Rupee (₹)', locale: 'en-IN' },
  USD: { symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  EUR: { symbol: '€', label: 'Euro (€)', locale: 'en-IE' },
  GBP: { symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
  JPY: { symbol: '¥', label: 'Japanese Yen (¥)', locale: 'ja-JP' },
};

export function formatMoney(amount: number, currency: CurrencyCode = 'INR'): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasFraction = Math.abs(safe % 1) > 0.001;
  const formatted = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));

  return safe < 0 ? `-${meta.symbol}${formatted}` : `${meta.symbol}${formatted}`;
}
