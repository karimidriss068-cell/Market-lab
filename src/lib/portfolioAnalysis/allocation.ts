import {
  DIVERSIFIED,
  EQUITY_SECTORS,
  INSTRUMENT_REFERENCE,
  SP500_SECTOR_WEIGHTS,
  UNCLASSIFIED,
  type InstrumentRef,
} from "./referenceData";
import type {
  AllocationResult,
  ConcentrationFlag,
  Diversification,
  Holding,
  Slice,
} from "./types";

// Thresholds are deliberate rules of thumb, stated in the UI copy — not
// regulatory limits or advice. Exported so the panel can quote them.
export const SECTOR_HIGH_PCT = 60; // the "60%+ of portfolio in one sector" flag
export const SECTOR_ELEVATED_PCT = 40;
export const POSITION_HIGH_PCT = 40;
export const ASSET_CLASS_INFO_PCT = 90;

/** Reference lookup, with a sensible fallback for symbols we don't carry. */
export function classify(symbol: string, assetType: Holding["assetType"]): InstrumentRef {
  const known = INSTRUMENT_REFERENCE[symbol.toUpperCase()];
  if (known) return known;
  if (assetType === "crypto") return { assetClass: "Crypto", sector: "Crypto" };
  // An unlisted individual stock is still, certainly, an equity — only its sector is unknown.
  if (assetType === "stock") return { assetClass: "Equities", sector: UNCLASSIFIED };
  // An unlisted ETF/fund could be anything (bonds, equities, commodities…).
  return { assetClass: "Other", sector: UNCLASSIFIED };
}

function toSlices(totals: Map<string, number>, total: number): Slice[] {
  return Array.from(totals.entries())
    .map(([label, value]) => ({ label, value, weight: total > 0 ? value / total : 0 }))
    .sort((a, b) => b.value - a.value);
}

function add(map: Map<string, number>, key: string, value: number) {
  map.set(key, (map.get(key) ?? 0) + value);
}

/** 1 / Σ w² — "how many equal-sized pieces would be this concentrated". 1 = all in one, N = perfectly even across N. */
export function effectiveCount(weights: number[]): number {
  const hhi = weights.reduce((s, w) => s + w * w, 0);
  return hhi > 0 ? 1 / hhi : 0;
}

/**
 * 0–100 heuristic, three parts:
 *   50 pts — position spread:  effective # of positions, full marks at 10+
 *   30 pts — sector spread:    effective # of sector buckets, full marks at 6+
 *   20 pts — asset-class spread: effective # of asset classes, full marks at 3+
 * "Effective #" is 1/Σw² (inverse Herfindahl), so ten holdings where one is
 * 90% of the money count as barely more than one. It's a teaching heuristic:
 * it can't see correlations, so two different-looking holdings that move
 * together still count as diversification here.
 */
export function computeDiversification(
  positionWeights: number[],
  sectorWeights: number[],
  classWeights: number[]
): Diversification {
  const effectivePositions = effectiveCount(positionWeights);
  const effectiveSectors = effectiveCount(sectorWeights);
  const effectiveClasses = effectiveCount(classWeights);

  const raw =
    50 * Math.min(effectivePositions / 10, 1) +
    30 * Math.min(effectiveSectors / 6, 1) +
    20 * Math.min(effectiveClasses / 3, 1);
  const score = Math.round(raw);

  return {
    score,
    label: score >= 65 ? "Well diversified" : score >= 35 ? "Moderate" : "Concentrated",
    effectivePositions,
    effectiveSectors,
    effectiveClasses,
  };
}

const pctText = (w: number) => `${(w * 100).toFixed(0)}%`;

export function computeAllocation(holdings: Holding[]): AllocationResult {
  const live = holdings.filter((h) => h.value > 0);
  const total = live.reduce((s, h) => s + h.value, 0);

  const classTotals = new Map<string, number>();
  const sectorTotals = new Map<string, number>();
  const positionTotals = new Map<string, number>();
  let unclassified = 0;
  let lookThrough = 0;

  const spWeightSum = Object.values(SP500_SECTOR_WEIGHTS).reduce((s, w) => s + w, 0);

  for (const h of live) {
    const ref = classify(h.symbol, h.assetType);
    add(classTotals, ref.assetClass, h.value);
    add(positionTotals, h.symbol, h.value);

    if (ref.lookThroughSP500) {
      lookThrough += h.value;
      for (const [sector, w] of Object.entries(SP500_SECTOR_WEIGHTS)) {
        add(sectorTotals, sector, h.value * (w / spWeightSum));
      }
    } else {
      add(sectorTotals, ref.sector, h.value);
      if (ref.sector === UNCLASSIFIED) unclassified += h.value;
    }
  }

  const byAssetClass = toSlices(classTotals, total);
  const bySector = toSlices(sectorTotals, total);
  const byPosition = toSlices(positionTotals, total);

  const flags: ConcentrationFlag[] = [];
  if (total > 0) {
    // Only real equity sectors are eligible for the sector flag — "Fixed income"
    // or "Unclassified" being large is a different statement, handled below.
    const topSector = bySector.find((s) => EQUITY_SECTORS.includes(s.label));
    if (topSector && topSector.weight * 100 >= SECTOR_HIGH_PCT) {
      flags.push({
        severity: "high",
        message: `${pctText(topSector.weight)} of the portfolio is in one sector (${topSector.label}). A single sector's bad stretch would drive most of the result.`,
      });
    } else if (topSector && topSector.weight * 100 >= SECTOR_ELEVATED_PCT) {
      flags.push({
        severity: "elevated",
        message: `${pctText(topSector.weight)} of the portfolio is in one sector (${topSector.label}) — not extreme, but it's the biggest single bet.`,
      });
    }

    const topPosition = byPosition[0];
    // A broad index fund is one line item but already holds hundreds of
    // companies, so a big weight in it is a much milder statement than the
    // same weight in a single stock — flag it, but as a note, and say why.
    const topIsBroadFund =
      topPosition !== undefined &&
      classify(topPosition.label, holdings.find((h) => h.symbol === topPosition.label)?.assetType ?? "stock")
        .sector === DIVERSIFIED;
    const positionSeverity = topIsBroadFund ? "info" : "high";
    const broadFundNote = topIsBroadFund ? " It's a broad fund, so this is a milder concentration than one stock." : "";

    if (topPosition && byPosition.length === 1) {
      flags.push({
        severity: positionSeverity,
        message: `The whole portfolio is one position (${topPosition.label}).${broadFundNote}`,
      });
    } else if (topPosition && topPosition.weight * 100 >= POSITION_HIGH_PCT) {
      flags.push({
        severity: positionSeverity,
        message: `${topPosition.label} alone is ${pctText(topPosition.weight)} of the portfolio.${broadFundNote}`,
      });
    }

    const topClass = byAssetClass[0];
    if (topClass && topClass.weight * 100 >= ASSET_CLASS_INFO_PCT) {
      flags.push({
        severity: "info",
        message: `${pctText(topClass.weight)} is in one asset class (${topClass.label}). That's a common choice, but it means nothing in the portfolio is built to cushion a fall in it.`,
      });
    }

    const unclassifiedWeight = unclassified / total;
    if (unclassifiedWeight > 0.0001) {
      flags.push({
        severity: "info",
        message: `${pctText(unclassifiedWeight)} of the portfolio is in holdings this app has no sector data for, so sector concentration may be understated.`,
      });
    }
  }

  return {
    total,
    byAssetClass,
    bySector,
    byPosition,
    flags,
    diversification: computeDiversification(
      byPosition.map((s) => s.weight),
      bySector.map((s) => s.weight),
      byAssetClass.map((s) => s.weight)
    ),
    unclassifiedWeight: total > 0 ? unclassified / total : 0,
    costBasisSymbols: live.filter((h) => h.usedCostBasis).map((h) => h.symbol),
    lookThroughWeight: total > 0 ? lookThrough / total : 0,
  };
}
