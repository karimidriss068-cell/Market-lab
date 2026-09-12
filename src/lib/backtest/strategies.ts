import type { Bar } from "@/lib/marketdata/types";
import { rsi, sma, macd } from "@/lib/indicators";
import { detectCrossovers } from "@/lib/patterns";
import type { Signal, Strategy } from "./types";

/** Empty (all-null) signal array the right length for `bars`. */
function blankSignals(bars: Bar[]): Signal[] {
  return new Array<Signal>(bars.length).fill(null);
}

/** Map from unix-second bar time to its index, for placing time-stamped events. */
function timeIndex(bars: Bar[]): Map<number, number> {
  return new Map(bars.map((b, i) => [b.time, i]));
}

const goldenCross: Strategy = {
  id: "golden-cross",
  name: "Golden / Death Cross",
  description:
    "Buy when the fast SMA crosses above the slow SMA (golden cross); sell when it crosses back below (death cross). Long-only.",
  params: [
    { key: "fastPeriod", label: "Fast SMA", default: 50, min: 2, max: 100, step: 1 },
    { key: "slowPeriod", label: "Slow SMA", default: 200, min: 5, max: 300, step: 1 },
  ],
  generateSignals(bars, params) {
    const signals = blankSignals(bars);
    const fast = Math.max(2, Math.round(params.fastPeriod));
    const slow = Math.max(fast + 1, Math.round(params.slowPeriod));
    const byTime = timeIndex(bars);

    for (const cross of detectCrossovers(bars, fast, slow)) {
      const i = byTime.get(cross.startTime);
      if (i === undefined) continue;
      signals[i] = cross.type === "golden_cross" ? "buy" : "sell";
    }
    return signals;
  },
};

const rsiReversion: Strategy = {
  id: "rsi-reversion",
  name: "RSI Oversold / Overbought",
  description:
    "Buy when RSI drops below the oversold level (default 30); sell when RSI rises above the overbought level (default 70). Long-only.",
  params: [
    { key: "period", label: "RSI period", default: 14, min: 2, max: 50, step: 1 },
    { key: "oversold", label: "Oversold <", default: 30, min: 5, max: 45, step: 1 },
    { key: "overbought", label: "Overbought >", default: 70, min: 55, max: 95, step: 1 },
  ],
  generateSignals(bars, params) {
    const signals = blankSignals(bars);
    const period = Math.max(2, Math.round(params.period));
    const oversold = params.oversold;
    const overbought = Math.max(oversold + 1, params.overbought);
    const byTime = timeIndex(bars);

    for (const point of rsi(bars, period)) {
      const i = byTime.get(point.time);
      if (i === undefined) continue;
      if (point.value < oversold) signals[i] = "buy";
      else if (point.value > overbought) signals[i] = "sell";
    }
    return signals;
  },
};

const smaTrendFollow: Strategy = {
  id: "sma-trend-follow",
  name: "SMA Trend Follow",
  description:
    "Buy when the close crosses above its own SMA (price re-enters an uptrend); sell when it crosses back below. Long-only, single moving average — a simpler trend rule than the dual-SMA cross above.",
  params: [{ key: "period", label: "SMA period", default: 50, min: 5, max: 200, step: 1 }],
  generateSignals(bars, params) {
    const signals = blankSignals(bars);
    const period = Math.max(2, Math.round(params.period));
    const smaPoints = sma(bars, period);
    const byTime = timeIndex(bars);

    let prevAbove: boolean | null = null;
    for (const point of smaPoints) {
      const i = byTime.get(point.time);
      if (i === undefined) continue;
      const close = bars[i].close;
      const above = close > point.value;

      if (prevAbove !== null && above !== prevAbove) {
        signals[i] = above ? "buy" : "sell";
      }
      prevAbove = above;
    }
    return signals;
  },
};

const macdSignalCross: Strategy = {
  id: "macd-signal-cross",
  name: "MACD Signal Cross",
  description:
    "Buy when the MACD line crosses above its signal line (momentum turning up); sell when it crosses back below. Long-only.",
  params: [
    { key: "fastPeriod", label: "Fast EMA", default: 12, min: 2, max: 50, step: 1 },
    { key: "slowPeriod", label: "Slow EMA", default: 26, min: 5, max: 100, step: 1 },
    { key: "signalPeriod", label: "Signal EMA", default: 9, min: 2, max: 50, step: 1 },
  ],
  generateSignals(bars, params) {
    const signals = blankSignals(bars);
    const fast = Math.max(2, Math.round(params.fastPeriod));
    const slow = Math.max(fast + 1, Math.round(params.slowPeriod));
    const signalPeriod = Math.max(2, Math.round(params.signalPeriod));
    const { macdLine, signalLine } = macd(bars, fast, slow, signalPeriod);
    const byTime = timeIndex(bars);
    const signalByTime = new Map(signalLine.map((p) => [p.time, p.value]));

    let prevDiff: number | null = null;
    for (const point of macdLine) {
      const signalValue = signalByTime.get(point.time);
      if (signalValue === undefined) continue;
      const i = byTime.get(point.time);
      if (i === undefined) continue;

      const diff = point.value - signalValue;
      if (prevDiff !== null && Math.sign(diff) !== Math.sign(prevDiff) && diff !== 0) {
        signals[i] = diff > 0 ? "buy" : "sell";
      }
      prevDiff = diff;
    }
    return signals;
  },
};

export const STRATEGIES: Strategy[] = [goldenCross, rsiReversion, smaTrendFollow, macdSignalCross];

export function getStrategy(id: string): Strategy | undefined {
  return STRATEGIES.find((s) => s.id === id);
}

/** The param defaults for a strategy as a plain `{ key: value }` map. */
export function defaultParams(strategy: Strategy): Record<string, number> {
  return Object.fromEntries(strategy.params.map((p) => [p.key, p.default]));
}
