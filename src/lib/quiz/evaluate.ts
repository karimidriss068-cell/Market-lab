import type { Bar } from "@/lib/marketdata/types";
import { sma, rsi } from "@/lib/indicators";
import { detectCrossovers, detectSupportResistance } from "@/lib/patterns";
import type { Direction, SignalKey } from "./types";

// A move smaller than this (close-to-close over the reveal window) counts
// as "sideways" rather than forcing every attempt into up/down.
const SIDEWAYS_THRESHOLD_PCT = 2;

export function classifyDirection(lastVisibleClose: number, lastFutureClose: number): Direction {
  const changePct = ((lastFutureClose - lastVisibleClose) / lastVisibleClose) * 100;
  if (changePct > SIDEWAYS_THRESHOLD_PCT) return "up";
  if (changePct < -SIDEWAYS_THRESHOLD_PCT) return "down";
  return "sideways";
}

/**
 * For each signal the user picked, a simple, documented rule for whether it
 * "played out" — i.e. whether the classic reading of that signal at the
 * cutoff actually matched what happened next. These are teaching heuristics,
 * not a rigorous backtest: each checks one textbook reading of the signal,
 * not every way a trader might use it.
 */
export function evaluateSignals(
  visibleBars: Bar[],
  futureBars: Bar[],
  selected: SignalKey[]
): SignalKey[] {
  if (visibleBars.length === 0 || futureBars.length === 0) return [];

  const lastVisibleClose = visibleBars[visibleBars.length - 1].close;
  const lastFutureClose = futureBars[futureBars.length - 1].close;
  const actual = classifyDirection(lastVisibleClose, lastFutureClose);
  const playedOut: SignalKey[] = [];

  if (selected.includes("trend")) {
    // Rising SMA20 = textbook uptrend context; falling = downtrend context.
    // "Played out" means price kept going the way the trend was already pointing.
    const smaPoints = sma(visibleBars, 20);
    if (smaPoints.length >= 2) {
      const slopeUp = smaPoints[smaPoints.length - 1].value > smaPoints[smaPoints.length - 2].value;
      if ((slopeUp && actual === "up") || (!slopeUp && actual === "down")) playedOut.push("trend");
    }
  }

  if (selected.includes("rsi")) {
    // Textbook mean-reversion reading: oversold (<30) expects a bounce up,
    // overbought (>70) expects a pullback down. Says nothing if RSI was
    // in the neutral 30-70 band — that's not a signal either way.
    const rsiPoints = rsi(visibleBars, 14);
    const latestRsi = rsiPoints[rsiPoints.length - 1]?.value;
    if (latestRsi !== undefined) {
      if ((latestRsi < 30 && actual === "up") || (latestRsi > 70 && actual === "down")) {
        playedOut.push("rsi");
      }
    }
  }

  if (selected.includes("maCross")) {
    // Shorter periods than the dashboard's default 50/200 — a quiz window
    // is short, so a cross needs to be plausible to have happened in it.
    const crosses = detectCrossovers(visibleBars, 10, 30);
    const recent = crosses[crosses.length - 1];
    if (recent) {
      const barsSinceCross = visibleBars.length - 1 - visibleBars.findIndex((b) => b.time === recent.startTime);
      const isRecent = barsSinceCross >= 0 && barsSinceCross <= 15; // cross still "live" near the cutoff
      if (isRecent) {
        if (
          (recent.type === "golden_cross" && actual === "up") ||
          (recent.type === "death_cross" && actual === "down")
        ) {
          playedOut.push("maCross");
        }
      }
    }
  }

  if (selected.includes("supportResistance")) {
    // "Played out" here means price was sitting near a level at the cutoff
    // and then moved the textbook-expected way off it (bounced off support,
    // rejected off resistance) rather than breaking through.
    const levels = detectSupportResistance(visibleBars);
    const nearby = levels.find((l) => Math.abs(lastVisibleClose - l.priceLevel) / l.priceLevel < 0.02);
    if (nearby) {
      if ((nearby.type === "support" && actual === "up") || (nearby.type === "resistance" && actual === "down")) {
        playedOut.push("supportResistance");
      }
    }
  }

  if (selected.includes("volume")) {
    // Elevated volume right at the cutoff, read as "something was building" —
    // played out if a real (non-sideways) move actually followed.
    if (visibleBars.length >= 10) {
      const recent5 = visibleBars.slice(-5);
      const prior15 = visibleBars.slice(-20, -5);
      const recentAvg = recent5.reduce((s, b) => s + b.volume, 0) / recent5.length;
      const priorAvg = prior15.length > 0 ? prior15.reduce((s, b) => s + b.volume, 0) / prior15.length : 0;
      const elevated = priorAvg > 0 && recentAvg > priorAvg * 1.2;
      if (elevated && actual !== "sideways") playedOut.push("volume");
    }
  }

  return playedOut;
}
