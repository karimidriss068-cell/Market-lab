/**
 * Symbol search is free-form (any symbol Twelve Data recognizes across
 * stocks/ETFs/funds/crypto), not a hardcoded list. This just validates the
 * *shape* of what's being requested before spending an API call on it —
 * actual existence is whatever the provider says when we fetch it.
 *
 * The "/" and the longer max length exist for crypto pairs like "BTC/USD"
 * or "1000SATS/USD" — equities never contain a slash.
 */
const SYMBOL_PATTERN = /^[A-Z0-9.\-/]{1,20}$/;

export function normalizeSymbol(value: string): string {
  return value.trim().toUpperCase();
}

export function isValidSymbolShape(value: string): boolean {
  return SYMBOL_PATTERN.test(value);
}
