import type { Bar } from "@/lib/marketdata/types";
import { sma, ema } from "./movingAverages";
import { rsi } from "./rsi";
import { macd } from "./macd";
import type { IndicatorSettings } from "./types";

export interface IndicatorExplainer {
  title: string;
  definition: string;
  /** Computed from the bars actually on screen — not a generic textbook line. */
  interpret: (bars: Bar[]) => string;
}

function trendWord(current: number, past: number): "rising" | "falling" | "flat" {
  const threshold = Math.abs(past) * 0.0015;
  if (current - past > threshold) return "rising";
  if (current - past < -threshold) return "falling";
  return "flat";
}

function movingAverageInterpretation(bars: Bar[], period: number, kind: "SMA" | "EMA"): string {
  const points = kind === "SMA" ? sma(bars, period) : ema(bars, period);
  if (points.length === 0) return `Not enough data on screen yet — need at least ${period} bars.`;

  const latest = points[points.length - 1];
  const price = bars[bars.length - 1].close;
  const diffPct = ((price - latest.value) / latest.value) * 100;
  const priorIndex = Math.max(0, points.length - 6);
  const trend = trendWord(latest.value, points[priorIndex].value);
  const direction = diffPct >= 0 ? "above" : "below";
  const bias = diffPct >= 0 ? "bullish" : "bearish";

  return `Price ($${price.toFixed(2)}) is currently ${Math.abs(diffPct).toFixed(1)}% ${direction} the ${period}-period ${kind} ($${latest.value.toFixed(2)}), which is ${trend}. Read as loose ${bias} context, not a signal by itself — moving averages lag price and work best for gauging trend direction in trending markets, poorly in choppy ones.`;
}

export const INDICATOR_EXPLAINERS: Record<keyof IndicatorSettings, IndicatorExplainer> = {
  sma20: {
    title: "SMA 20",
    definition: "Simple Moving Average of the last 20 closes — every bar weighted equally.",
    interpret: (bars) => movingAverageInterpretation(bars, 20, "SMA"),
  },
  sma50: {
    title: "SMA 50",
    definition: "Simple Moving Average of the last 50 closes — every bar weighted equally.",
    interpret: (bars) => movingAverageInterpretation(bars, 50, "SMA"),
  },
  ema20: {
    title: "EMA 20",
    definition:
      "Exponential Moving Average of the last 20 closes — weights recent bars more heavily than SMA, so it reacts faster to new price action (and whipsaws faster too).",
    interpret: (bars) => movingAverageInterpretation(bars, 20, "EMA"),
  },
  rsi: {
    title: "RSI 14",
    definition:
      "Relative Strength Index — a 0-100 momentum oscillator based on the size of recent gains vs. losses. Conventionally, above 70 is called \"overbought\" and below 30 \"oversold\".",
    interpret: (bars) => {
      const points = rsi(bars, 14);
      if (points.length === 0) return "Not enough data on screen yet — need at least 15 bars.";
      const value = points[points.length - 1].value;

      let zone: string;
      if (value >= 70) {
        zone =
          "in overbought territory — often read as a caution flag that upward momentum is stretched, though strong trends can stay overbought for a long time, so this alone isn't a sell signal.";
      } else if (value <= 30) {
        zone =
          "in oversold territory — often read as a caution flag that downward momentum is stretched, though strong downtrends can stay oversold for a long time, so this alone isn't a buy signal.";
      } else {
        zone = "in neutral territory — no strong overbought/oversold read right now.";
      }
      return `RSI is currently ${value.toFixed(1)}, ${zone}`;
    },
  },
  macd: {
    title: "MACD",
    definition:
      "Moving Average Convergence/Divergence — the gap between a 12- and 26-period EMA (the MACD line), smoothed by a 9-period EMA (the signal line). The histogram is MACD minus signal.",
    interpret: (bars) => {
      const { macdLine, signalLine, histogram } = macd(bars, 12, 26, 9);
      if (histogram.length === 0) return "Not enough data on screen yet — need at least 34 bars.";

      const latestHist = histogram[histogram.length - 1].value;
      const priorHist = histogram.length > 1 ? histogram[histogram.length - 2].value : latestHist;
      const latestMacd = macdLine[macdLine.length - 1].value;
      const latestSignal = signalLine[signalLine.length - 1].value;
      const side = latestMacd >= latestSignal ? "above" : "below";
      const bias = latestMacd >= latestSignal ? "bullish" : "bearish";
      const momentum = Math.abs(latestHist) > Math.abs(priorHist) ? "growing" : "shrinking";

      return `MACD (${latestMacd.toFixed(2)}) is currently ${side} its signal line (${latestSignal.toFixed(2)}) — ${momentum} ${bias} momentum (histogram ${latestHist.toFixed(2)}). Like any moving-average-based tool, it lags: it confirms momentum shifts more reliably than it predicts them.`;
    },
  },
};
