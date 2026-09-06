/**
 * Candle granularity. This is every interval value Twelve Data's
 * `time_series` endpoint actually accepts — verified live against their API
 * (a plain GET per value) rather than assumed from docs. Notably absent:
 * "1s" (second-level) and "3day" both come back as a hard 400 Bad Request —
 * Twelve Data does not support either at any plan tier, free or paid.
 */
export const INTERVAL_OPTIONS = [
  { value: "1min", label: "1m" },
  { value: "5min", label: "5m" },
  { value: "15min", label: "15m" },
  { value: "30min", label: "30m" },
  { value: "45min", label: "45m" },
  { value: "1h", label: "1H" },
  { value: "2h", label: "2H" },
  { value: "4h", label: "4H" },
  { value: "1day", label: "1D" },
  { value: "1week", label: "1W" },
  { value: "1month", label: "1M" },
] as const;

export type IntervalValue = (typeof INTERVAL_OPTIONS)[number]["value"];

export const DEFAULT_INTERVAL: IntervalValue = "1day";

export function isValidInterval(value: string): value is IntervalValue {
  return INTERVAL_OPTIONS.some((i) => i.value === value);
}

/** Sub-day granularities need time-of-day on the axis/crosshair; daily+ don't. */
export function isIntradayInterval(interval: IntervalValue): boolean {
  return !["1day", "1week", "1month"].includes(interval);
}
