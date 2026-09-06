import type { Bar } from "@/lib/marketdata/types";
import type { IndicatorPoint, MacdResult } from "./types";
import { emaOfSeries } from "./movingAverages";

/**
 * MACD: fast EMA minus slow EMA, plus an EMA-smoothed signal line of that
 * difference, plus the histogram (macd - signal). Defaults (12/26/9) are
 * the conventional ones.
 */
export function macd(bars: Bar[], fastPeriod = 12, slowPeriod = 26, signalPeriod = 9): MacdResult {
  const closes = bars.map((b) => b.close);
  const fastEma = emaOfSeries(closes, fastPeriod);
  const slowEma = emaOfSeries(closes, slowPeriod);

  if (slowEma.length === 0) {
    return { macdLine: [], signalLine: [], histogram: [] };
  }

  // Both EMAs are indexed from bar 0, just with different start offsets
  // (fastPeriod-1 and slowPeriod-1 respectively) — align them by bar index,
  // starting once the slower (later-starting) one has values.
  const fastOffset = bars.length - fastEma.length;
  const slowOffset = bars.length - slowEma.length;

  const macdValues: number[] = [];
  const macdTimes: number[] = [];
  for (let i = slowOffset; i < bars.length; i++) {
    macdValues.push(fastEma[i - fastOffset] - slowEma[i - slowOffset]);
    macdTimes.push(bars[i].time);
  }

  const macdLine: IndicatorPoint[] = macdTimes.map((time, i) => ({ time, value: macdValues[i] }));

  const signalValues = emaOfSeries(macdValues, signalPeriod);
  const signalOffset = macdValues.length - signalValues.length;

  const signalLine: IndicatorPoint[] = signalValues.map((value, i) => ({
    time: macdTimes[i + signalOffset],
    value,
  }));

  const histogram: IndicatorPoint[] = signalValues.map((signalValue, i) => {
    const idx = i + signalOffset;
    return { time: macdTimes[idx], value: macdValues[idx] - signalValue };
  });

  return { macdLine, signalLine, histogram };
}
