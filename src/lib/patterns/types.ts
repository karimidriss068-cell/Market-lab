export type PatternType =
  | "support"
  | "resistance"
  | "golden_cross"
  | "death_cross"
  | "trendline_break_support"
  | "trendline_break_resistance";

interface PatternBase {
  type: PatternType;
  /** Unix seconds, UTC — authoritative, matches Bar.time exactly (used for chart placement). */
  startTime: number;
  endTime: number;
  /** ISO yyyy-mm-dd, derived from startTime/endTime — for display and the {type, startDate, endDate, confidence_note} shape. */
  startDate: string;
  endDate: string;
  /** Plain-language reasoning, not a statistical score — this is rule-based, not ML. */
  confidence_note: string;
}

export interface SupportResistancePattern extends PatternBase {
  type: "support" | "resistance";
  priceLevel: number;
  touches: number;
}

export interface CrossoverPattern extends PatternBase {
  type: "golden_cross" | "death_cross";
  fastPeriod: number;
  slowPeriod: number;
  price: number;
}

export interface TrendlineBreakPattern extends PatternBase {
  type: "trendline_break_support" | "trendline_break_resistance";
  anchorStart: { time: number; price: number };
  anchorEnd: { time: number; price: number };
  breakTime: number;
  breakPrice: number;
}

export type DetectedPattern = SupportResistancePattern | CrossoverPattern | TrendlineBreakPattern;

export interface PatternSettings {
  supportResistance: boolean;
  crossovers: boolean;
  trendlines: boolean;
}

export const DEFAULT_PATTERN_SETTINGS: PatternSettings = {
  supportResistance: false,
  crossovers: false,
  trendlines: false,
};
