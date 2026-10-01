export type AssetClass = "Equities" | "Fixed income" | "Commodities" | "Crypto" | "Other";

/** One aggregated holding (all open lots of a symbol) with its current dollar value. */
export interface Holding {
  symbol: string;
  assetType: "stock" | "etf" | "fund" | "crypto";
  /** Current market value, or cost basis when no live price was available. */
  value: number;
  /** True when `value` fell back to cost basis because no live quote was available. */
  usedCostBasis: boolean;
}

export interface Slice {
  label: string;
  value: number;
  /** Fraction of total portfolio value, 0–1. */
  weight: number;
}

export type FlagSeverity = "high" | "elevated" | "info";

export interface ConcentrationFlag {
  severity: FlagSeverity;
  message: string;
}

export type DiversificationLabel = "Concentrated" | "Moderate" | "Well diversified";

export interface Diversification {
  /** 0–100 heuristic — see computeDiversification for exactly what goes into it. */
  score: number;
  label: DiversificationLabel;
  /** Effective number of independent-sized positions (1 / Σw²). */
  effectivePositions: number;
  effectiveSectors: number;
  effectiveClasses: number;
}

export interface AllocationResult {
  total: number;
  byAssetClass: Slice[];
  bySector: Slice[];
  byPosition: Slice[];
  flags: ConcentrationFlag[];
  diversification: Diversification;
  /** Fraction of value whose sector the reference map doesn't cover. */
  unclassifiedWeight: number;
  /** Symbols priced at cost basis instead of a live quote. */
  costBasisSymbols: string[];
  /** Fraction of value held in funds whose sector split is approximated by S&P 500 sector weights. */
  lookThroughWeight: number;
}
