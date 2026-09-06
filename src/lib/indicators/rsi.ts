import type { Bar } from "@/lib/marketdata/types";
import type { IndicatorPoint } from "./types";

/**
 * Relative Strength Index via Wilder's smoothing (the standard RSI, not
 * a plain-average variant) — average gain/loss is seeded from a simple
 * average of the first `period` changes, then smoothed forward with
 * weight `1/period` per subsequent bar.
 */
export function rsi(bars: Bar[], period = 14): IndicatorPoint[] {
  if (bars.length < period + 1) return [];

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const change = bars[i].close - bars[i - 1].close;
    if (change > 0) gainSum += change;
    else lossSum -= change;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  const toRsi = (gain: number, loss: number) => (loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));

  const points: IndicatorPoint[] = [{ time: bars[period].time, value: toRsi(avgGain, avgLoss) }];

  for (let i = period + 1; i < bars.length; i++) {
    const change = bars[i].close - bars[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    points.push({ time: bars[i].time, value: toRsi(avgGain, avgLoss) });
  }

  return points;
}
