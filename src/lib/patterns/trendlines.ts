import type { Bar } from "@/lib/marketdata/types";
import { findPivotHighs, findPivotLows, type Pivot } from "./pivots";
import { toISODate } from "./format";
import type { TrendlineBreakPattern } from "./types";

// A close has to clear the projected line by more than this to count as a
// real break — keeps ordinary noise around the line from firing constantly.
const BREAK_TOLERANCE_PCT = 0.004;

function detectBreakOfLine(
  bars: Bar[],
  anchor1: Pivot,
  anchor2: Pivot,
  direction: "support" | "resistance"
): TrendlineBreakPattern | null {
  const slope = (anchor2.price - anchor1.price) / (anchor2.time - anchor1.time);

  for (let i = anchor2.index + 1; i < bars.length; i++) {
    const bar = bars[i];
    const expected = anchor2.price + slope * (bar.time - anchor2.time);
    const deviation = (bar.close - expected) / expected;
    const broken = direction === "support" ? deviation < -BREAK_TOLERANCE_PCT : deviation > BREAK_TOLERANCE_PCT;

    if (broken) {
      const label = direction === "support" ? "Support" : "Resistance";
      const verb = direction === "support" ? "below" : "above";
      return {
        type: direction === "support" ? "trendline_break_support" : "trendline_break_resistance",
        startTime: anchor1.time,
        endTime: bar.time,
        startDate: toISODate(anchor1.time),
        endDate: toISODate(bar.time),
        anchorStart: { time: anchor1.time, price: anchor1.price },
        anchorEnd: { time: anchor2.time, price: anchor2.price },
        breakTime: bar.time,
        breakPrice: bar.close,
        confidence_note: `${label} trendline connecting ${toISODate(anchor1.time)} ($${anchor1.price.toFixed(2)}) and ${toISODate(anchor2.time)} ($${anchor2.price.toFixed(2)}) was broken ${verb} on ${toISODate(bar.time)} at $${bar.close.toFixed(2)}.`,
      };
    }
  }
  return null;
}

/**
 * Basic trendline breaks: connect the two most recent swing lows into a
 * support line (and the two most recent swing highs into a resistance
 * line), project each forward, and check whether price has since closed
 * decisively past it. Deliberately simple — one candidate line per side,
 * not a search over every possible pair of pivots.
 */
export function detectTrendlineBreaks(
  bars: Bar[],
  options: { left?: number; right?: number } = {}
): TrendlineBreakPattern[] {
  const { left = 3, right = 3 } = options;
  const pivotLows = findPivotLows(bars, left, right);
  const pivotHighs = findPivotHighs(bars, left, right);

  const patterns: TrendlineBreakPattern[] = [];

  if (pivotLows.length >= 2) {
    const [low1, low2] = pivotLows.slice(-2);
    const broken = detectBreakOfLine(bars, low1, low2, "support");
    if (broken) patterns.push(broken);
  }

  if (pivotHighs.length >= 2) {
    const [high1, high2] = pivotHighs.slice(-2);
    const broken = detectBreakOfLine(bars, high1, high2, "resistance");
    if (broken) patterns.push(broken);
  }

  return patterns;
}
