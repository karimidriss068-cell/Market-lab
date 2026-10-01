import { SHARIAH_REFERENCE } from "./referenceData";
import type { ShariahScreenResult, ShariahStatus } from "./types";

export type { ShariahProfile, ShariahScreenResult, ShariahStatus, BusinessActivity } from "./types";

// AAOIFI/Dow-Jones-Islamic-style thresholds this simplified screen teaches:
// debt and interest-bearing exposure each capped around a third and a
// twentieth of the business, respectively. Real screens vary by index
// provider — this is one common shape, not "the" official one.
const DEBT_THRESHOLD_PCT = 33;
const DEBT_WARNING_MARGIN_PCT = 8; // within this many points of the cap = "questionable", not a clean pass
const INTEREST_THRESHOLD_PCT = 5;
const INTEREST_WARNING_MARGIN_PCT = 2;

/**
 * Runs the screen for a symbol against the static reference data.
 * Returns null when the symbol has no reference entry — callers should
 * render that as "Unknown", not as a compliance judgment.
 */
export function getShariahScreen(symbol: string): ShariahScreenResult | null {
  const profile = SHARIAH_REFERENCE[symbol.toUpperCase()];
  if (!profile) return null;

  if (profile.businessActivity === "prohibited") {
    return { status: "non_compliant", reasons: [profile.businessActivityNote], profile };
  }

  const reasons: string[] = [];
  let status: ShariahStatus = "compliant";

  if (profile.debtToMarketCapPct >= DEBT_THRESHOLD_PCT) {
    status = "non_compliant";
    reasons.push(
      `Debt is ~${profile.debtToMarketCapPct}% of market cap — at or above the ${DEBT_THRESHOLD_PCT}% screen threshold.`
    );
  } else if (profile.debtToMarketCapPct >= DEBT_THRESHOLD_PCT - DEBT_WARNING_MARGIN_PCT) {
    status = "questionable";
    reasons.push(
      `Debt is ~${profile.debtToMarketCapPct}% of market cap — close to the ${DEBT_THRESHOLD_PCT}% screen threshold.`
    );
  }

  if (profile.interestIncomePct >= INTEREST_THRESHOLD_PCT) {
    status = "non_compliant";
    reasons.push(
      `Interest/non-permissible income is ~${profile.interestIncomePct}% of revenue — at or above the ${INTEREST_THRESHOLD_PCT}% screen threshold.`
    );
  } else if (profile.interestIncomePct >= INTEREST_THRESHOLD_PCT - INTEREST_WARNING_MARGIN_PCT) {
    if (status === "compliant") status = "questionable";
    reasons.push(
      `Interest/non-permissible income is ~${profile.interestIncomePct}% of revenue — close to the ${INTEREST_THRESHOLD_PCT}% screen threshold.`
    );
  }

  if (reasons.length === 0) {
    reasons.push(
      `${profile.businessActivityNote} Both ratios are comfortably under common screen thresholds.`
    );
  }

  return { status, reasons, profile };
}

export function hasShariahReference(symbol: string): boolean {
  return symbol.toUpperCase() in SHARIAH_REFERENCE;
}
