export type Band = "conservative" | "moderate" | "aggressive";
export type Dimension = "tolerance" | "capacity";

export interface AnswerOption {
  label: string;
  /** 1 (most cautious) … 4 (most risk-seeking). */
  points: 1 | 2 | 3 | 4;
  /** A hard ceiling this single answer imposes on the capacity band, regardless of the average. */
  capsAt?: Band;
}

export interface Question {
  id: string;
  dimension: Dimension;
  text: string;
  options: AnswerOption[];
}

/** question id → chosen option index */
export type Answers = Record<string, number>;

export interface ModelAllocation {
  band: Band;
  title: string;
  stocksPct: number;
  bondsPct: number;
  summary: string;
  tradeoff: string;
}

export interface RiskResult {
  band: Band;
  toleranceBand: Band;
  capacityBand: Band;
  toleranceAvg: number;
  capacityAvg: number;
  /** Which dimension set the final band; "both" when they agree. */
  limitedBy: "tolerance" | "capacity" | "both";
  /** Plain-language notes on any hard caps or flags that applied. */
  notes: string[];
}
