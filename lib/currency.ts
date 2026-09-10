/**
 * Currency formatting helper.
 *
 * Amounts are stored in cents (integer) in Appwrite. This helper converts
 * to the display currency and formats with the correct symbol.
 *
 * The currency is derived from:
 * 1. The row's `currency` field (if present, e.g. payslips, expense_claims)
 * 2. The company's `payscale_config.currency` (fallback)
 * 3. "USD" (final fallback)
 */

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  BDT: "৳",
  INR: "₹",
  PKR: "₨",
  AED: "د.إ",
  SAR: "﷼",
  SGD: "S$",
  MYR: "RM",
  AUD: "A$",
  CAD: "C$",
};

/**
 * Format an amount in cents to a display string with currency symbol.
 *
 * @param cents - Amount in cents (e.g. 95000 = $950.00)
 * @param currency - ISO 4217 currency code (e.g. "USD", "EUR", "BDT")
 * @returns Formatted string (e.g. "$950.00", "€950.00")
 */
export function formatCurrency(cents: number, currency: string = "USD"): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + " ";
  const dollars = (Number(cents || 0) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return `${symbol}${dollars}`;
}

/**
 * Format an amount in cents to a display string with currency symbol
 * and 2 decimal places (for precise display, e.g. expense claims).
 */
export function formatCurrencyPrecise(cents: number, currency: string = "USD"): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + " ";
  const dollars = (Number(cents || 0) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${dollars}`;
}

/**
 * Get the currency symbol for a currency code.
 */
export function getCurrencySymbol(currency: string = "USD"): string {
  return CURRENCY_SYMBOLS[currency] || currency + " ";
}
