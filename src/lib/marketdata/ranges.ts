/**
 * How far back to fetch, as a calendar-day lookback window sent to Twelve
 * Data as `start_date`. Independent of `interval` (candle size) — e.g.
 * range=5D + interval=1min shows 5 days of 1-minute candles, range=5D +
 * interval=1day shows 5 days of daily candles.
 *
 * `days: null` (Max) skips `start_date` entirely and instead asks for the
 * largest single response Twelve Data allows (outputsize=5000) — for daily
 * bars that's ~20 years; for 1-minute bars it's ~2-3 trading weeks. That's
 * a real API limit, not a bug — see fetchBars' DESC-then-reverse trick for
 * why "the most recent 5000" is what you get, not an arbitrary old slice.
 */
export const RANGE_OPTIONS = [
  { value: "1D", label: "1 Day", days: 1 },
  { value: "3D", label: "3 Days", days: 3 },
  { value: "5D", label: "5 Days", days: 5 },
  { value: "1W", label: "1 Week", days: 7 },
  { value: "1M", label: "1 Month", days: 30 },
  { value: "3M", label: "3 Months", days: 90 },
  { value: "6M", label: "6 Months", days: 182 },
  { value: "1Y", label: "1 Year", days: 365 },
  { value: "5Y", label: "5 Years", days: 1825 },
  { value: "MAX", label: "Max", days: null },
] as const;

export type RangeValue = (typeof RANGE_OPTIONS)[number]["value"];

export const DEFAULT_RANGE: RangeValue = "1Y";

export function isValidRange(value: string): value is RangeValue {
  return RANGE_OPTIONS.some((r) => r.value === value);
}

export function daysForRange(range: RangeValue): number | null {
  return RANGE_OPTIONS.find((r) => r.value === range)!.days;
}
