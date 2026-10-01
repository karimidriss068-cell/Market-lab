import { QUESTIONS } from "./questions";
import type { Answers, Band, Dimension, ModelAllocation, RiskResult } from "./types";

const ORDER: Band[] = ["conservative", "moderate", "aggressive"];
export const lowerBand = (a: Band, b: Band): Band => (ORDER.indexOf(a) <= ORDER.indexOf(b) ? a : b);

/** Average points → band. Thresholds chosen so "all 2s" lands conservative, "all 3s" moderate. */
export function bandForAverage(avg: number): Band {
  return avg < 2.25 ? "conservative" : avg < 3.25 ? "moderate" : "aggressive";
}

/**
 * Example stock/bond splits used to teach what each risk level tends to look like.
 * They are illustrations, not recommendations, and name no securities.
 */
export const MODELS: Record<Band, ModelAllocation> = {
  conservative: {
    band: "conservative",
    title: "Conservative",
    stocksPct: 30,
    bondsPct: 70,
    summary: "Leans on bonds for stability, with some stocks for growth.",
    tradeoff:
      "Typically smaller swings and smaller drops, in exchange for lower long-run growth — and a higher chance that inflation eats into the real value of the money.",
  },
  moderate: {
    band: "moderate",
    title: "Moderate",
    stocksPct: 60,
    bondsPct: 40,
    summary: "A balanced mix: stocks drive growth, bonds soften the falls.",
    tradeoff:
      "Typically meaningful drops in bad years (stocks can fall sharply), balanced by better long-run growth than a bond-heavy mix. It asks you to sit through those drops.",
  },
  aggressive: {
    band: "aggressive",
    title: "Aggressive",
    stocksPct: 80,
    bondsPct: 20,
    summary: "Mostly stocks, with a smaller bond cushion.",
    tradeoff:
      "Typically the highest long-run growth potential and the biggest, longest drops. It only works if you can hold through a bad stretch without selling at the bottom.",
  },
};

function dimensionAverage(answers: Answers, dimension: Dimension): number {
  const qs = QUESTIONS.filter((q) => q.dimension === dimension);
  return qs.reduce((s, q) => s + q.options[answers[q.id]].points, 0) / qs.length;
}

export function isComplete(answers: Answers): boolean {
  return QUESTIONS.every((q) => Number.isInteger(answers[q.id]) && q.options[answers[q.id]] !== undefined);
}

export function scoreRiskProfile(answers: Answers): RiskResult {
  if (!isComplete(answers)) throw new Error("scoreRiskProfile needs every question answered.");

  const toleranceAvg = dimensionAverage(answers, "tolerance");
  const capacityAvg = dimensionAverage(answers, "capacity");
  const toleranceBand = bandForAverage(toleranceAvg);

  let capacityBand = bandForAverage(capacityAvg);
  const notes: string[] = [];
  // Hard caps: a single answer can limit capacity no matter how the rest averages out.
  for (const q of QUESTIONS.filter((q) => q.dimension === "capacity")) {
    const cap = q.options[answers[q.id]].capsAt;
    if (cap && lowerBand(capacityBand, cap) !== capacityBand) {
      capacityBand = cap;
      notes.push(`Your answer to "${q.text}" limits how much risk your situation can absorb, whatever your other answers say.`);
    }
  }
  if (q_runwayShort(answers)) {
    notes.push(
      "With under 3 months of expenses set aside, many educators suggest building an emergency fund before investing for growth, so a market drop never forces you to sell."
    );
  }

  const band = lowerBand(toleranceBand, capacityBand);
  const limitedBy = toleranceBand === capacityBand ? "both" : band === toleranceBand ? "tolerance" : "capacity";

  return { band, toleranceBand, capacityBand, toleranceAvg, capacityAvg, limitedBy, notes };
}

function q_runwayShort(answers: Answers): boolean {
  const q = QUESTIONS.find((q) => q.id === "runway")!;
  return q.options[answers[q.id]].points === 1;
}
