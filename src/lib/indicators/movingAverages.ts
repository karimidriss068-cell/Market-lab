import type { Bar } from "@/lib/marketdata/types";
import type { IndicatorPoint } from "./types";

/** Simple moving average of closing price over `period` bars. */
export function sma(bars: Bar[], period: number): IndicatorPoint[] {
  if (bars.length < period) return [];

  const points: IndicatorPoint[] = [];
  let sum = 0;
  for (let i = 0; i < bars.length; i++) {
    sum += bars[i].close;
    if (i >= period) sum -= bars[i - period].close;
    if (i >= period - 1) points.push({ time: bars[i].time, value: sum / period });
  }
  return points;
}

/**
 * Exponential moving average of a raw value series. Exported (not just
 * `ema`) because MACD needs to run this same smoothing over its own MACD
 * line, not over closing prices — see macd.ts.
 */
export function emaOfSeries(values: number[], period: number): number[] {
  if (values.length < period) return [];

  const k = 2 / (period + 1);
  const result: number[] = [];

  // Seed the first EMA value with a plain SMA of the first `period` values
  // — the standard convention, avoids the alternative (seeding with the
  // first raw value) skewing early output toward a single outlier.
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let prev = sum / period;
  result.push(prev);

  for (let i = period; i < values.length; i++) {
    const value = values[i] * k + prev * (1 - k);
    result.push(value);
    prev = value;
  }
  return result;
}

/** Exponential moving average of closing price over `period` bars. */
export function ema(bars: Bar[], period: number): IndicatorPoint[] {
  const closes = bars.map((b) => b.close);
  const values = emaOfSeries(closes, period);
  const offset = bars.length - values.length; // == period - 1, when values is non-empty
  return values.map((value, i) => ({ time: bars[i + offset].time, value }));
}
