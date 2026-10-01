/**
 * Modern-portfolio-theory basics, computed from daily closes.
 *
 * Method (stated in the UI too, so nobody mistakes this for more than it is):
 *  - Use only dates on which EVERY holding has a close (so a crypto holding's
 *    weekend prices and a stock's market holidays don't misalign anything).
 *  - Daily simple return per holding; the portfolio's daily return is the
 *    weighted sum at today's market-value weights — i.e. "what would this
 *    exact mix have done over the window", with constant weights.
 *  - Annualize with 252 trading days: return = mean daily × 252,
 *    volatility = sample std-dev of daily × √252.
 *  - Sharpe = (annual return − risk-free rate) / volatility.
 *
 * "Expected return" here is the historical average, a backward-looking
 * estimate — not a forecast, and a short window makes it very noisy.
 */

export const TRADING_DAYS_PER_YEAR = 252;
export const MIN_COMMON_DAYS = 30; // below this the stats are too noisy to show at all

export interface PricePoint {
  /** yyyy-mm-dd (UTC) */
  date: string;
  close: number;
}

export interface HoldingSeries {
  symbol: string;
  /** Weight in the analysed portfolio, 0–1. Weights are renormalised to sum to 1. */
  weight: number;
  prices: PricePoint[];
}

export interface HoldingStats {
  symbol: string;
  weight: number;
  annualReturn: number;
  annualVolatility: number;
}

export interface MptResult {
  expectedReturn: number; // annualised, historical average — fraction (0.12 = 12%)
  volatility: number; // annualised std-dev — fraction
  /** null when volatility is 0 (a flat series has no meaningful Sharpe). */
  sharpe: number | null;
  riskFreeRate: number;
  observations: number; // number of daily returns used
  startDate: string;
  endDate: string;
  holdings: HoldingStats[];
}

export type MptOutcome =
  | { ok: true; result: MptResult }
  | { ok: false; reason: string };

export function mean(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

/** Sample (n−1) standard deviation. */
export function sampleStdDev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) * (x - m), 0) / (xs.length - 1));
}

export function computeMpt(series: HoldingSeries[], riskFreeRate: number): MptOutcome {
  if (series.length === 0) return { ok: false, reason: "No holdings with price history to analyse." };

  // Dates present in every series, ascending.
  const dateSets = series.map((s) => new Set(s.prices.map((p) => p.date)));
  const common = series[0].prices
    .map((p) => p.date)
    .filter((d) => dateSets.every((set) => set.has(d)))
    .sort();

  if (common.length < MIN_COMMON_DAYS + 1) {
    return {
      ok: false,
      reason: `Only ${common.length} dates in common across all holdings — need at least ${MIN_COMMON_DAYS + 1} to say anything meaningful. A recently-listed holding limits the whole portfolio's history.`,
    };
  }

  const totalWeight = series.reduce((s, h) => s + h.weight, 0);
  if (!(totalWeight > 0)) return { ok: false, reason: "Holdings have no positive value." };

  const closeByDate = series.map((s) => new Map(s.prices.map((p) => [p.date, p.close])));

  // returns[i][t] = daily simple return of holding i on common[t+1]
  const returns = series.map((_, i) =>
    common.slice(1).map((d, t) => {
      const prev = closeByDate[i].get(common[t])!;
      const cur = closeByDate[i].get(d)!;
      return cur / prev - 1;
    })
  );

  const weights = series.map((s) => s.weight / totalWeight);
  const portfolioDaily = common.slice(1).map((_, t) =>
    weights.reduce((sum, w, i) => sum + w * returns[i][t], 0)
  );

  const expectedReturn = mean(portfolioDaily) * TRADING_DAYS_PER_YEAR;
  const volatility = sampleStdDev(portfolioDaily) * Math.sqrt(TRADING_DAYS_PER_YEAR);

  return {
    ok: true,
    result: {
      expectedReturn,
      volatility,
      sharpe: volatility > 0 ? (expectedReturn - riskFreeRate) / volatility : null,
      riskFreeRate,
      observations: portfolioDaily.length,
      startDate: common[0],
      endDate: common[common.length - 1],
      holdings: series.map((s, i) => ({
        symbol: s.symbol,
        weight: weights[i],
        annualReturn: mean(returns[i]) * TRADING_DAYS_PER_YEAR,
        annualVolatility: sampleStdDev(returns[i]) * Math.sqrt(TRADING_DAYS_PER_YEAR),
      })),
    },
  };
}
