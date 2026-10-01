import type { MptResult } from "./mpt";

/**
 * Same shape as src/lib/indicators/explanations.ts: a fixed plain-English
 * `definition`, plus an `interpret` line computed from the numbers actually
 * on screen rather than a generic textbook sentence.
 */
export interface MetricExplainer {
  title: string;
  /** Always-visible one-liner under the number. */
  caption: string;
  definition: string;
  interpret: (r: MptResult, lookbackLabel: string) => string;
}

const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits)}%`;

function sharpeVerdict(s: number): string {
  if (s < 0) return "negative — plain cash would have paid more than this mix did, with less risk";
  if (s < 0.5) return "weak — not much return for the bumpiness";
  if (s < 1) return "decent — a reasonable return for the risk taken";
  if (s < 2) return "good — strong return for the risk taken";
  return "unusually high — often a sign of a short or lucky window rather than lasting skill";
}

export const MPT_EXPLAINERS: Record<"expectedReturn" | "volatility" | "sharpe", MetricExplainer> = {
  expectedReturn: {
    title: "Expected return",
    caption: "Average yearly return of this exact mix over the window — history, not a forecast.",
    definition:
      "The average yearly return this exact mix of holdings delivered over the look-back window, annualised. It's a backward-looking estimate: nothing guarantees the future looks like the past.",
    interpret: (r, lookback) =>
      `Over ${lookback}, this mix averaged ${pct(r.expectedReturn)} a year. A short window, or one that happened to be unusually strong or weak, can badly mislead — don't read it as what comes next.`,
  },
  volatility: {
    title: "Volatility",
    caption: "How bumpy the ride was — a bigger number means bigger swings.",
    definition:
      "How much the portfolio's value bounces around, measured as the annualised standard deviation of its daily returns. Higher means a bumpier ride, in both directions.",
    interpret: (r) =>
      `About ±${pct(r.volatility)} a year around the average. If returns were bell-shaped, roughly two years in three would land within that band of the average — but real markets have fatter tails, so the bad years can be worse than that.`,
  },
  sharpe: {
    title: "Sharpe ratio",
    caption: "Return above cash for each unit of risk — higher is better.",
    definition:
      "Return earned per unit of risk, after subtracting what cash would have paid: (annual return − risk-free rate) ÷ volatility. It lets you compare a calm 6% against a wild 8% on equal footing.",
    interpret: (r) =>
      r.sharpe === null
        ? "Can't be computed — volatility over this window was zero."
        : `${r.sharpe.toFixed(2)} (using a ${pct(r.riskFreeRate)} risk-free rate): ${sharpeVerdict(r.sharpe)}. It treats upside and downside swings the same, and assumes returns are roughly bell-shaped.`,
  },
};
