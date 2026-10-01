import type { Bar } from "@/lib/marketdata/types";
import { findPivotHighs, findPivotLows, type Pivot } from "./pivots";
import { toISODate } from "./format";
import type { SupportResistancePattern } from "./types";

/** Greedily group pivots whose price is within `tolerancePct` of the running cluster average. */
function clusterPivots(pivots: Pivot[], tolerancePct: number): Pivot[][] {
  if (pivots.length === 0) return [];

  const sorted = [...pivots].sort((a, b) => a.price - b.price);
  const clusters: Pivot[][] = [[sorted[0]]];

  for (let i = 1; i < sorted.length; i++) {
    const current = clusters[clusters.length - 1];
    const clusterAvg = current.reduce((sum, p) => sum + p.price, 0) / current.length;
    const withinTolerance = Math.abs(sorted[i].price - clusterAvg) / clusterAvg <= tolerancePct;

    if (withinTolerance) current.push(sorted[i]);
    else clusters.push([sorted[i]]);
  }

  return clusters;
}

/**
 * Support/resistance via pivot clustering: find swing highs/lows, then
 * group ones that reversed at nearly the same price into a "level". A
 * cluster needs at least `minTouches` pivots to count — one bounce isn't
 * a level, it's noise.
 */
export function detectSupportResistance(
  bars: Bar[],
  options: { left?: number; right?: number; tolerancePct?: number; minTouches?: number } = {}
): SupportResistancePattern[] {
  const { left = 3, right = 3, tolerancePct = 0.015, minTouches = 2 } = options;
  if (bars.length < left + right + 1) return [];

  const toPattern = (cluster: Pivot[], type: "support" | "resistance"): SupportResistancePattern => {
    const byTime = [...cluster].sort((a, b) => a.time - b.time);
    const start = byTime[0];
    const end = byTime[byTime.length - 1];
    const priceLevel = cluster.reduce((sum, p) => sum + p.price, 0) / cluster.length;
    const label = type === "support" ? "Support" : "Resistance";

    return {
      type,
      startTime: start.time,
      endTime: end.time,
      startDate: toISODate(start.time),
      endDate: toISODate(end.time),
      priceLevel,
      touches: cluster.length,
      confidence_note: `${label} zone near $${priceLevel.toFixed(2)} — price reversed here ${cluster.length} separate times between ${toISODate(start.time)} and ${toISODate(end.time)}.`,
    };
  };

  const resistancePatterns = clusterPivots(findPivotHighs(bars, left, right), tolerancePct)
    .filter((c) => c.length >= minTouches)
    .map((c) => toPattern(c, "resistance"));

  const supportPatterns = clusterPivots(findPivotLows(bars, left, right), tolerancePct)
    .filter((c) => c.length >= minTouches)
    .map((c) => toPattern(c, "support"));

  return [...resistancePatterns, ...supportPatterns];
}

/** Most levels drawn per side — caps clutter on the price axis. */
export const MAX_SR_LEVELS_PER_SIDE = 3;

/**
 * The strongest (most-touched) levels the chart actually draws, plus how
 * many the detector found in total. Shared by the chart and its caption so
 * what the UI says is on screen can't drift from what is.
 */
export function selectDisplayedSupportResistance(levels: SupportResistancePattern[]): {
  shown: SupportResistancePattern[];
  total: number;
} {
  const strongest = (type: SupportResistancePattern["type"]) =>
    levels
      .filter((l) => l.type === type)
      .sort((a, b) => b.touches - a.touches)
      .slice(0, MAX_SR_LEVELS_PER_SIDE);
  return { shown: [...strongest("support"), ...strongest("resistance")], total: levels.length };
}
