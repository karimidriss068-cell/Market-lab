"use client";

import { useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { Disclaimer } from "@/components/ui/disclaimer";
import { GlossaryTerm } from "./glossary-term";
import {
  MPT_EXPLAINERS,
  computeMpt,
  type Holding,
  type HoldingSeries,
} from "@/lib/portfolioAnalysis";
import type { Bar } from "@/lib/marketdata/types";

// Each holding costs one data request, and the free tier allows 8/minute.
const MAX_HOLDINGS = 8;

const LOOKBACKS = [
  { value: "1Y", label: "1 year", words: "the last year" },
  { value: "3Y", label: "3 years", words: "the last 3 years" },
] as const;
type Lookback = (typeof LOOKBACKS)[number]["value"];

const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const toDate = (unixSeconds: number) => new Date(unixSeconds * 1000).toISOString().slice(0, 10);

type Fetched = {
  key: string; // symbols + lookback this data was fetched for
  bySymbol: Record<string, Bar[]>;
  failures: { symbol: string; message: string }[];
};
type Status = { kind: "idle" } | { kind: "loading"; progress: string } | { kind: "done"; data: Fetched };

async function fetchBars(symbol: string, assetType: string, range: string): Promise<Bar[]> {
  const res = await fetch(
    `/api/ohlcv?symbol=${encodeURIComponent(symbol)}&assetType=${assetType}&interval=1day&range=${range}`
  );
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Failed to fetch history.");
  return body.bars as Bar[];
}

export function MptPanel({ holdings }: { holdings: Holding[] }) {
  const [lookback, setLookback] = useState<Lookback>("1Y");
  const [rfInput, setRfInput] = useState("4.0");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Biggest holdings first; anything past the cap is left out (and said so).
  const analysed = useMemo(
    () => [...holdings].filter((h) => h.value > 0).sort((a, b) => b.value - a.value).slice(0, MAX_HOLDINGS),
    [holdings]
  );
  const omitted = holdings.filter((h) => h.value > 0).length - analysed.length;
  const totalValue = holdings.reduce((s, h) => s + (h.value > 0 ? h.value : 0), 0);
  const currentKey = `${analysed.map((h) => h.symbol).sort().join(",")}|${lookback}`;

  const riskFree = Math.min(Math.max(Number(rfInput) || 0, 0), 25) / 100;
  const lookbackInfo = LOOKBACKS.find((l) => l.value === lookback)!;

  async function calculate() {
    const key = currentKey;
    const bySymbol: Record<string, Bar[]> = {};
    const failures: Fetched["failures"] = [];
    for (let i = 0; i < analysed.length; i++) {
      const h = analysed[i];
      setStatus({ kind: "loading", progress: `Fetching ${h.symbol} (${i + 1}/${analysed.length})…` });
      try {
        bySymbol[h.symbol] = await fetchBars(h.symbol, h.assetType, lookback);
      } catch (err) {
        failures.push({ symbol: h.symbol, message: err instanceof Error ? err.message : "Failed." });
      }
    }
    setStatus({ kind: "done", data: { key, bySymbol, failures } });
  }

  const outcome = useMemo(() => {
    if (status.kind !== "done") return null;
    const series: HoldingSeries[] = analysed
      .filter((h) => status.data.bySymbol[h.symbol])
      .map((h) => ({
        symbol: h.symbol,
        weight: h.value,
        prices: status.data.bySymbol[h.symbol].map((b) => ({ date: toDate(b.time), close: b.close })),
      }));
    return { series, outcome: computeMpt(series, riskFree) };
  }, [status, analysed, riskFree]);

  const mptResult = outcome && outcome.outcome.ok ? outcome.outcome.result : null;
  const stale = status.kind === "done" && status.data.key !== currentKey;
  const coveredValue = outcome ? outcome.series.reduce((s, h) => s + h.weight, 0) : 0;

  return (
    <Panel className="p-4 sm:p-6">
      <h2 className="font-serif text-lg text-ink">Risk &amp; return (MPT basics)</h2>
      <Disclaimer className="mt-3">
        Everything here is computed from past prices; past performance doesn&apos;t predict future
        results, and &ldquo;expected return&rdquo; below is just the historical average, not a forecast.
      </Disclaimer>

      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">Look-back</span>
          {LOOKBACKS.map((l) => (
            <button
              key={l.value}
              type="button"
              onClick={() => setLookback(l.value)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
                lookback === l.value ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">
            <GlossaryTerm
              term="Risk-free rate"
              definition="What you could earn with essentially no risk — usually a short-term US Treasury yield. The Sharpe ratio measures return above this."
              interpretation="This is an assumption you set, not a live number: set it to roughly the current 3-month Treasury yield."
            />
          </span>
          <input
            type="number"
            min={0}
            max={25}
            step={0.1}
            value={rfInput}
            onChange={(e) => setRfInput(e.target.value)}
            aria-label="Risk-free rate (%)"
            className="w-20 rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
          />
          <span className="text-sm text-muted">%</span>
        </label>
        <button
          type="button"
          onClick={calculate}
          disabled={status.kind === "loading" || analysed.length === 0}
          className="whitespace-nowrap rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {status.kind === "done" ? "Recalculate" : "Calculate"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">
        Fetches daily price history for {analysed.length} holding{analysed.length === 1 ? "" : "s"} (one data request each;
        the free tier allows 8 per minute), so this runs on demand, not on page load.
        {omitted > 0 && ` ${omitted} smaller holding${omitted === 1 ? " is" : "s are"} left out (cap is ${MAX_HOLDINGS}).`}
      </p>

      {status.kind === "loading" && <p className="mt-4 text-sm text-muted">{status.progress}</p>}

      {status.kind === "done" && status.data.failures.length > 0 && (
        <div className="mt-4 text-sm text-loss" data-testid="mpt-failures">
          {status.data.failures.map((f) => (
            <p key={f.symbol}>
              Couldn&apos;t load {f.symbol}: {f.message}
            </p>
          ))}
        </div>
      )}

      {stale && (
        <p className="mt-4 text-sm text-muted">
          Your holdings or look-back changed since this was calculated — press Recalculate to refresh.
        </p>
      )}

      {outcome && !outcome.outcome.ok && (
        <p className="mt-4 text-sm text-muted" data-testid="mpt-error">
          {outcome.outcome.reason}
        </p>
      )}

      {mptResult && (
        <div className={stale ? "opacity-50" : ""} data-testid="mpt-results">
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {(["expectedReturn", "volatility", "sharpe"] as const).map((key) => {
              const r = mptResult;
              const ex = MPT_EXPLAINERS[key];
              const value =
                key === "expectedReturn"
                  ? pct(r.expectedReturn)
                  : key === "volatility"
                    ? pct(r.volatility)
                    : r.sharpe === null
                      ? "—"
                      : r.sharpe.toFixed(2);
              return (
                <div key={key} data-testid={`metric-${key}`}>
                  <div className="text-xs font-medium uppercase tracking-wide text-muted">
                    <GlossaryTerm
                      term={ex.title}
                      definition={ex.definition}
                      interpretation={ex.interpret(r, lookbackInfo.words)}
                    />
                  </div>
                  <div className="mt-1 font-mono text-3xl text-ink">{value}</div>
                  <p className="mt-1 text-xs text-muted">{ex.caption}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm" data-testid="mpt-holdings">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 font-medium">Holding</th>
                  <th className="pb-2 text-right font-medium">Weight</th>
                  <th className="pb-2 text-right font-medium" title="Average yearly return">
                    Return<span className="hidden sm:inline"> / yr</span>
                  </th>
                  <th className="pb-2 text-right font-medium" title="Annualised volatility">
                    <span className="sm:hidden">Vol.</span>
                    <span className="hidden sm:inline">Volatility</span>
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs">
                {mptResult.holdings.map((h) => (
                  <tr key={h.symbol} className="border-t border-white/10">
                    <td className="py-1.5 text-ink">{h.symbol}</td>
                    <td className="py-1.5 text-right text-muted">{pct(h.weight)}</td>
                    <td className={`py-1.5 text-right ${h.annualReturn >= 0 ? "text-gain" : "text-loss"}`}>
                      {pct(h.annualReturn)}
                    </td>
                    <td className="py-1.5 text-right text-muted">{pct(h.annualVolatility)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-muted" data-testid="mpt-meta">
            {mptResult.observations} daily returns, {mptResult.startDate} →{" "}
            {mptResult.endDate}. Holdings analysed cover {pct(totalValue > 0 ? coveredValue / totalValue : 0, 0)}{" "}
            of portfolio value, held at today&apos;s weights throughout. Only dates where every holding
            traded are used, so the shortest history limits the window. Annualised over 252 trading days.
          </p>
        </div>
      )}
    </Panel>
  );
}
