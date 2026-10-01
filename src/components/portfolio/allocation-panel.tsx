"use client";

import { useMemo } from "react";
import { Panel } from "@/components/ui/panel";
import { Disclaimer } from "@/components/ui/disclaimer";
import { InfoTooltip } from "@/components/dashboard/info-tooltip";
import {
  ASSET_CLASS_INFO_PCT,
  POSITION_HIGH_PCT,
  SECTOR_ELEVATED_PCT,
  SECTOR_HIGH_PCT,
  computeAllocation,
  type FlagSeverity,
  type Holding,
  type Slice,
} from "@/lib/portfolioAnalysis";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const pct = (w: number) => `${(w * 100).toFixed(1)}%`;

const FLAG_STYLE: Record<FlagSeverity, { label: string; className: string }> = {
  high: { label: "High", className: "text-loss" },
  elevated: { label: "Elevated", className: "text-ink" },
  info: { label: "Note", className: "text-muted" },
};

function GlossaryTerm({
  term,
  definition,
  interpretation,
}: {
  term: string;
  definition: string;
  interpretation?: string;
}) {
  return (
    <InfoTooltip definition={definition} interpretation={interpretation} align="left">
      <span className="cursor-help">
        {term}
        <sup className="ml-0.5 text-[0.6rem] text-muted/70">ⓘ</sup>
      </span>
    </InfoTooltip>
  );
}

function BreakdownList({ title, slices, testId }: { title: string; slices: Slice[]; testId: string }) {
  return (
    <div data-testid={testId}>
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">{title}</h3>
      <ul className="mt-3 space-y-2">
        {slices.map((s) => (
          <li key={s.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-ink">{s.label}</span>
              <span className="font-mono text-xs text-muted">
                {pct(s.weight)} · {usd(s.value)}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-white/10">
              <div className="h-full rounded bg-white/70" style={{ width: `${Math.max(s.weight * 100, 0.5)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AllocationPanel({ holdings, pricesLoading }: { holdings: Holding[]; pricesLoading: boolean }) {
  const result = useMemo(() => computeAllocation(holdings), [holdings]);
  const { diversification: div } = result;

  return (
    <Panel className="p-6">
      <h2 className="font-serif text-lg text-ink">Allocation &amp; concentration</h2>
      <Disclaimer className="mt-3">
        Sector and asset-class tags come from a small built-in reference list, and the flag
        thresholds are rules of thumb, not limits.
      </Disclaimer>

      {pricesLoading && <p className="mt-4 text-sm text-muted">Loading live prices…</p>}
      {!pricesLoading && result.total === 0 && (
        <p className="mt-4 text-sm text-muted">Nothing to break down yet.</p>
      )}

      {result.total > 0 && (
        <>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              <GlossaryTerm
                term="Diversification score"
                definition="A rough 0–100 gauge of how spread out the money is across positions (50 pts), sectors (30) and asset classes (20). Ten holdings where one is 90% of the money count as barely more than one."
                interpretation={`Effective spread: ${div.effectivePositions.toFixed(1)} positions, ${div.effectiveSectors.toFixed(1)} sectors, ${div.effectiveClasses.toFixed(1)} asset classes. It can't see correlation — two different tickers that move together still count as diversification here.`}
              />
            </span>
            <span data-testid="diversification-score" className="font-mono text-3xl text-ink">
              {div.score}
            </span>
            <span className="text-sm text-muted">/ 100 — {div.label}</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Total value {usd(result.total)}
            {result.costBasisSymbols.length > 0 &&
              ` · ${result.costBasisSymbols.join(", ")} valued at cost basis (no live price)`}
          </p>

          <div className="mt-5" data-testid="flags">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
              <GlossaryTerm
                term="Concentration risk"
                definition="Having so much money in one position, sector or asset class that a bad stretch for just that one thing dominates the whole result."
                interpretation={`Flags here: a sector at ${SECTOR_HIGH_PCT}%+ (elevated from ${SECTOR_ELEVATED_PCT}%), one position at ${POSITION_HIGH_PCT}%+, or one asset class at ${ASSET_CLASS_INFO_PCT}%+. Rules of thumb, not regulatory limits.`}
              />
            </h3>
            {result.flags.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No concentration flags — no sector, position or asset class crosses the thresholds above.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {result.flags.map((f, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span
                      className={`mt-0.5 w-16 shrink-0 font-mono text-[10px] uppercase tracking-wide ${FLAG_STYLE[f.severity].className}`}
                    >
                      {FLAG_STYLE[f.severity].label}
                    </span>
                    <span className="text-ink">{f.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <BreakdownList title="By asset class" slices={result.byAssetClass} testId="by-asset-class" />
            <BreakdownList title="By sector" slices={result.bySector} testId="by-sector" />
          </div>
          {result.lookThroughWeight > 0 && (
            <p className="mt-4 text-xs text-muted">
              {pct(result.lookThroughWeight)} of the portfolio is in broad US-equity funds (SPY, VOO,
              IVV, VTI), spread across sectors using approximate S&amp;P 500 sector weights — an
              estimate, not the fund&apos;s live holdings.
            </p>
          )}
        </>
      )}
    </Panel>
  );
}
