import type { Bar } from "@/lib/marketdata/types";
import { sma } from "@/lib/indicators";
import { toISODate } from "./format";
import type { CrossoverPattern } from "./types";

/**
 * Golden cross (fast SMA crosses above slow) / death cross (crosses below).
 * Classically 50/200-*day* SMAs — here it's 50/200 *bars* of whatever
 * interval was requested, which is the standard generalization charting
 * tools make for non-daily timeframes. Needs at least `slowPeriod` bars
 * to ever fire; returns [] otherwise rather than erroring.
 */
export function detectCrossovers(
  bars: Bar[],
  fastPeriod = 50,
  slowPeriod = 200
): CrossoverPattern[] {
  const fast = sma(bars, fastPeriod);
  const slow = sma(bars, slowPeriod);
  if (fast.length === 0 || slow.length === 0) return [];

  const slowByTime = new Map(slow.map((p) => [p.time, p.value]));
  const closeByTime = new Map(bars.map((b) => [b.time, b.close]));

  const patterns: CrossoverPattern[] = [];
  let prevFast: number | null = null;
  let prevSlow: number | null = null;

  for (const point of fast) {
    const slowValue = slowByTime.get(point.time);
    if (slowValue === undefined) continue; // slow SMA isn't available yet this early

    if (prevFast !== null && prevSlow !== null) {
      const price = closeByTime.get(point.time) ?? point.value;

      if (prevFast <= prevSlow && point.value > slowValue) {
        patterns.push({
          type: "golden_cross",
          startTime: point.time,
          endTime: point.time,
          startDate: toISODate(point.time),
          endDate: toISODate(point.time),
          fastPeriod,
          slowPeriod,
          price,
          confidence_note: `${fastPeriod}-period SMA crossed above the ${slowPeriod}-period SMA on ${toISODate(point.time)} — classic bullish "golden cross".`,
        });
      } else if (prevFast >= prevSlow && point.value < slowValue) {
        patterns.push({
          type: "death_cross",
          startTime: point.time,
          endTime: point.time,
          startDate: toISODate(point.time),
          endDate: toISODate(point.time),
          fastPeriod,
          slowPeriod,
          price,
          confidence_note: `${fastPeriod}-period SMA crossed below the ${slowPeriod}-period SMA on ${toISODate(point.time)} — classic bearish "death cross".`,
        });
      }
    }

    prevFast = point.value;
    prevSlow = slowValue;
  }

  return patterns;
}
