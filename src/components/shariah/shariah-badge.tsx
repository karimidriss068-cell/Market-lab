"use client";

import { getShariahScreen } from "@/lib/shariah";
import { InfoTooltip } from "@/components/dashboard/info-tooltip";

const STATUS_LABEL: Record<string, string> = {
  compliant: "Compliant",
  questionable: "Borderline",
  non_compliant: "Non-compliant",
};

/**
 * Small screen result badge for a symbol, shown on watchlist/portfolio rows.
 * Reuses the dashboard's hover-tooltip pattern for the "why" — this is a
 * simplified, static reference screen (see src/lib/shariah), not a live
 * compliance verdict, so the tooltip always says so.
 */
export function ShariahBadge({ symbol }: { symbol: string }) {
  const result = getShariahScreen(symbol);

  if (!result) {
    return (
      <span className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted/50">
        No screen
      </span>
    );
  }

  const toneClass =
    result.status === "compliant"
      ? "text-gain border-gain/40"
      : result.status === "non_compliant"
        ? "text-loss border-loss/40"
        : "text-muted border-white/25";

  return (
    <InfoTooltip
      definition="Simplified Shariah-compliance screen: business activity plus two balance-sheet ratios (debt/market cap, interest income/revenue). Based on static, illustrative reference figures — not live fundamentals — since the free data feed this app uses doesn't provide balance-sheet data. Treat this as a teaching example of how these screens work, not an actual compliance ruling."
      interpretation={result.reasons.join(" ")}
    >
      <span
        className={`cursor-help rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${toneClass}`}
      >
        {STATUS_LABEL[result.status]}
      </span>
    </InfoTooltip>
  );
}
