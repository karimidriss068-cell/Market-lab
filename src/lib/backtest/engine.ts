import type { Bar } from "@/lib/marketdata/types";
import type { BacktestResult, EquityPoint, Strategy, Trade } from "./types";

export interface BacktestOptions {
  /** Starting account value. Only scales the numbers — returns are unaffected. */
  initialCapital?: number;
  /**
   * Fraction of available cash committed on each buy signal (0-1). The rest
   * stays uninvested cash (not compounded, not lent out) — a simple stand-in
   * for "don't bet the whole account on one setup," not a real sizing model
   * (no volatility targeting, no per-trade risk-of-capital calc).
   */
  positionSizePct?: number;
}

/** Largest peak-to-trough decline in an equity series, and how long it took to recover (or "never", if it didn't). */
function computeDrawdown(equityCurve: EquityPoint[]): {
  maxDrawdownPct: number;
  maxDrawdownDurationBars: number;
} {
  let peak = -Infinity;
  let peakIndex = 0;
  let maxDrawdownPct = 0;
  let maxDrawdownDurationBars = 0;
  let worstPeakIndex = 0;
  let worstTroughIndex = 0;

  for (let i = 0; i < equityCurve.length; i++) {
    const value = equityCurve[i].strategy;
    if (value > peak) {
      peak = value;
      peakIndex = i;
    }
    const drawdown = peak > 0 ? (peak - value) / peak : 0;
    if (drawdown > maxDrawdownPct) {
      maxDrawdownPct = drawdown;
      worstPeakIndex = peakIndex;
      worstTroughIndex = i;
    }
  }

  // Duration = peak to the first bar the equity curve gets back to that
  // peak value, or to the end of the series if it never fully recovers.
  if (maxDrawdownPct > 0) {
    const peakValue = equityCurve[worstPeakIndex].strategy;
    let recoveryIndex = equityCurve.length - 1;
    for (let i = worstTroughIndex; i < equityCurve.length; i++) {
      if (equityCurve[i].strategy >= peakValue) {
        recoveryIndex = i;
        break;
      }
    }
    maxDrawdownDurationBars = recoveryIndex - worstPeakIndex;
  }

  return { maxDrawdownPct, maxDrawdownDurationBars };
}

/**
 * A deliberately simple long-only simulator: fully in cash or (up to
 * positionSizePct) in the asset, no leverage, no fees/slippage, fills at
 * each bar's close. Enough to compare a rule against buy-and-hold on the
 * same bars; not a substitute for a real execution model.
 */
export function runBacktest(
  bars: Bar[],
  strategy: Strategy,
  params: Record<string, number>,
  options: BacktestOptions = {}
): BacktestResult {
  const initialCapital = options.initialCapital ?? 10_000;
  const positionSizePct = Math.min(1, Math.max(0, options.positionSizePct ?? 1));

  if (bars.length === 0) {
    return {
      initialCapital,
      finalEquity: initialCapital,
      totalReturn: 0,
      buyHoldReturn: 0,
      numTrades: 0,
      winRate: 0,
      wins: 0,
      losses: 0,
      trades: [],
      equityCurve: [],
      openPositionAtEnd: false,
      maxDrawdownPct: 0,
      maxDrawdownDurationBars: 0,
    };
  }

  const signals = strategy.generateSignals(bars, params);
  const firstClose = bars[0].close;

  let cash = initialCapital;
  let shares = 0;
  let inPosition = false;
  let entryPrice = 0;
  let entryTime = 0;

  const trades: Trade[] = [];
  const equityCurve: EquityPoint[] = [];

  for (let i = 0; i < bars.length; i++) {
    const price = bars[i].close;
    const signal = signals[i];

    if (signal === "buy" && !inPosition && price > 0) {
      const cashCommitted = cash * positionSizePct;
      shares = cashCommitted / price;
      cash -= cashCommitted;
      inPosition = true;
      entryPrice = price;
      entryTime = bars[i].time;
    } else if (signal === "sell" && inPosition) {
      cash += shares * price;
      trades.push({
        entryTime,
        entryPrice,
        exitTime: bars[i].time,
        exitPrice: price,
        returnPct: price / entryPrice - 1,
        profit: (price - entryPrice) * shares,
      });
      shares = 0;
      inPosition = false;
    }

    const equity = cash + shares * price;
    equityCurve.push({
      time: bars[i].time,
      strategy: equity,
      buyHold: initialCapital * (price / firstClose),
    });
  }

  const finalEquity = equityCurve[equityCurve.length - 1].strategy;
  const wins = trades.filter((t) => t.returnPct > 0).length;
  const losses = trades.filter((t) => t.returnPct <= 0).length;
  const { maxDrawdownPct, maxDrawdownDurationBars } = computeDrawdown(equityCurve);

  return {
    initialCapital,
    finalEquity,
    totalReturn: finalEquity / initialCapital - 1,
    buyHoldReturn: bars[bars.length - 1].close / firstClose - 1,
    numTrades: trades.length,
    winRate: trades.length === 0 ? 0 : wins / trades.length,
    wins,
    losses,
    trades,
    equityCurve,
    openPositionAtEnd: inPosition,
    maxDrawdownPct,
    maxDrawdownDurationBars,
  };
}
