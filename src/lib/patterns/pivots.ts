import type { Bar } from "@/lib/marketdata/types";

export interface Pivot {
  index: number;
  time: number;
  price: number;
}

/**
 * A bar is a pivot high when its high is the strict max within a window of
 * `left` bars before and `right` bars after it (a "fractal" high) — the
 * standard, simple way to find swing points without any smoothing/fitting.
 */
export function findPivotHighs(bars: Bar[], left = 3, right = 3): Pivot[] {
  const pivots: Pivot[] = [];
  for (let i = left; i < bars.length - right; i++) {
    const high = bars[i].high;
    let isPivot = true;
    for (let j = i - left; j <= i + right; j++) {
      if (j === i) continue;
      if (bars[j].high >= high) {
        isPivot = false;
        break;
      }
    }
    if (isPivot) pivots.push({ index: i, time: bars[i].time, price: high });
  }
  return pivots;
}

/** Mirror of findPivotHighs for swing lows. */
export function findPivotLows(bars: Bar[], left = 3, right = 3): Pivot[] {
  const pivots: Pivot[] = [];
  for (let i = left; i < bars.length - right; i++) {
    const low = bars[i].low;
    let isPivot = true;
    for (let j = i - left; j <= i + right; j++) {
      if (j === i) continue;
      if (bars[j].low <= low) {
        isPivot = false;
        break;
      }
    }
    if (isPivot) pivots.push({ index: i, time: bars[i].time, price: low });
  }
  return pivots;
}
