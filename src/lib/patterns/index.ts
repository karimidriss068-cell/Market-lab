import type { Bar } from "@/lib/marketdata/types";
import { detectSupportResistance } from "./supportResistance";
import { detectCrossovers } from "./crossovers";
import { detectTrendlineBreaks } from "./trendlines";
import type { DetectedPattern } from "./types";

/** Runs every detector and returns the combined, unsorted list. */
export function detectPatterns(bars: Bar[]): DetectedPattern[] {
  return [
    ...detectSupportResistance(bars),
    ...detectCrossovers(bars),
    ...detectTrendlineBreaks(bars),
  ];
}

export {
  detectSupportResistance,
  selectDisplayedSupportResistance,
  MAX_SR_LEVELS_PER_SIDE,
} from "./supportResistance";
export { detectCrossovers } from "./crossovers";
export { detectTrendlineBreaks } from "./trendlines";
export { findPivotHighs, findPivotLows, type Pivot } from "./pivots";
export { PATTERN_EXPLAINERS, type PatternExplainer } from "./explanations";
export * from "./types";
