import type { Bar } from "@/lib/marketdata/types";
import type { BacktestResult, EquityPoint, Strategy, Trade } from "./types";

export interface BacktestOptions {
  /** Starting account value. Only scales the numbers — returns are unaffected. */
  initialCapital?: number;
}

/**
 * A deliberately simple long-only simulator: fully in cash or fully in the
 * asset, no leverage, no fees/slippage, fills at each bar's close. Enough
 * to compare a rule against buy-and-hold on the same bars; not a substitute
 * for a real execution model.
 */
export function runBacktest(
  bars: Bar[],
  strategy: Strategy,
  params: Record<string, number>,
  options: BacktestOptions = {}
): BacktestResult {
  const initialCapital = options.initialCapital ?? 10_000;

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
      shares = cash / price;
      cash = 0;
      inPosition = true;
      entryPrice = price;
      entryTime = bars[i].time;
    } else if (signal === "sell" && inPosition) {
      cash = shares * price;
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
  };
}
