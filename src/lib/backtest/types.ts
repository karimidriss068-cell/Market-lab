import type { Bar } from "@/lib/marketdata/types";

/** A per-bar trading instruction produced by a strategy. `null` = do nothing. */
export type Signal = "buy" | "sell" | null;

/** One tunable number a strategy exposes to the UI (e.g. RSI period). */
export interface StrategyParam {
  key: string;
  label: string;
  default: number;
  min: number;
  max: number;
  step?: number;
}

export interface Strategy {
  id: string;
  name: string;
  /** Plain-language description of the rule — this is rule-based, not ML. */
  description: string;
  params: StrategyParam[];
  /**
   * One signal per bar, same length and order as `bars`. The engine owns
   * position state, so a strategy may emit "buy" every bar it likes the
   * setup — repeat buys while already long (or sells while flat) are
   * simply ignored downstream.
   */
  generateSignals: (bars: Bar[], params: Record<string, number>) => Signal[];
}

/** A completed round-trip: entry to exit. Open positions at series end are not trades. */
export interface Trade {
  entryTime: number;
  entryPrice: number;
  exitTime: number;
  exitPrice: number;
  /** exitPrice / entryPrice - 1 */
  returnPct: number;
  /** Cash P&L on the position size held. */
  profit: number;
}

export interface EquityPoint {
  time: number;
  /** Strategy account value at this bar (cash + position marked to close). */
  strategy: number;
  /** Buy-and-hold account value: bought fully at the first bar, held throughout. */
  buyHold: number;
}

export interface BacktestResult {
  initialCapital: number;
  finalEquity: number;
  /** finalEquity / initialCapital - 1 */
  totalReturn: number;
  /** lastClose / firstClose - 1, over the exact same bars. */
  buyHoldReturn: number;
  numTrades: number;
  /** Winning round-trips / total round-trips. 0 when there were no trades. */
  winRate: number;
  wins: number;
  losses: number;
  trades: Trade[];
  equityCurve: EquityPoint[];
  /** True if the strategy was still holding when the data ran out. */
  openPositionAtEnd: boolean;
  /** Largest peak-to-trough decline in strategy equity, as a positive % (e.g. 0.18 = an 18% drawdown). */
  maxDrawdownPct: number;
  /** How many bars the equity curve spent between that peak and its eventual recovery back to it (or the end of the series, if it never recovered). */
  maxDrawdownDurationBars: number;
}
