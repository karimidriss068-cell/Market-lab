"use client";

import { useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { SymbolSearch } from "@/components/dashboard/symbol-search";
import { AllocationPanel } from "@/components/portfolio/allocation-panel";
import { MptPanel } from "@/components/portfolio/mpt-panel";
import { ShariahBadge } from "@/components/shariah/shariah-badge";
import { hasShariahReference } from "@/lib/shariah";
import {
  addPosition,
  closePosition,
  deletePosition,
  isLongHeld,
  readPositions,
} from "@/lib/portfolio";
import type { Position } from "@/lib/portfolio";
import type { AssetType } from "@/lib/marketdata/assetTypes";
import type { Holding } from "@/lib/portfolioAnalysis";
import type { SimpleQuote } from "@/lib/marketOverview";

const pct = (n: number) => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(2)}%`;
const todayISO = () => new Date().toISOString().slice(0, 10);

type QuotesState =
  | { status: "idle" | "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; bySymbol: Record<string, SimpleQuote> };

export function PortfolioView() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [quotes, setQuotes] = useState<QuotesState>({ status: "idle" });

  const [selected, setSelected] = useState<{ symbol: string; assetType: AssetType } | null>(null);
  const [shares, setShares] = useState("");
  const [entryPrice, setEntryPrice] = useState("");
  const [entryDate, setEntryDate] = useState(todayISO());
  const [reasoning, setReasoning] = useState("");

  const [closingId, setClosingId] = useState<string | null>(null);
  const [exitPriceInput, setExitPriceInput] = useState("");
  const [exitDateInput, setExitDateInput] = useState(todayISO());

  useEffect(() => {
    setPositions(readPositions());
    setHydrated(true);
  }, []);

  const openPositions = useMemo(() => positions.filter((p) => p.exitPrice === null), [positions]);
  const closedPositions = useMemo(() => positions.filter((p) => p.exitPrice !== null), [positions]);
  const openSymbols = useMemo(
    () => Array.from(new Set(openPositions.map((p) => p.symbol))),
    [openPositions]
  );

  useEffect(() => {
    if (!hydrated || openSymbols.length === 0) {
      setQuotes({ status: "idle" });
      return;
    }
    let cancelled = false;
    setQuotes({ status: "loading" });

    fetch("/api/watchlist-quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbols: openSymbols }),
    })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to fetch quotes.");
        return body.quotes as SimpleQuote[];
      })
      .then((list) => {
        if (cancelled) return;
        setQuotes({ status: "ready", bySymbol: Object.fromEntries(list.map((q) => [q.symbol, q])) });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setQuotes({ status: "error", message: err instanceof Error ? err.message : "Failed." });
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, openSymbols.join(",")]);

  // One row per symbol (all open lots merged), valued at the live price when
  // we have one, else cost basis — flagged so the panel can say so.
  const holdings = useMemo<Holding[]>(() => {
    const bySymbol = new Map<string, Holding>();
    for (const p of openPositions) {
      const livePrice = quotes.status === "ready" ? quotes.bySymbol[p.symbol]?.price : undefined;
      const value = p.shares * (livePrice ?? p.entryPrice);
      const existing = bySymbol.get(p.symbol);
      bySymbol.set(p.symbol, {
        symbol: p.symbol,
        assetType: p.assetType,
        value: (existing?.value ?? 0) + value,
        usedCostBasis: (existing?.usedCostBasis ?? false) || livePrice === undefined,
      });
    }
    return Array.from(bySymbol.values());
  }, [openPositions, quotes]);

  function resetForm() {
    setSelected(null);
    setShares("");
    setEntryPrice("");
    setEntryDate(todayISO());
    setReasoning("");
  }

  function handleOpen() {
    if (!selected || !shares || !entryPrice) return;
    const next = addPosition({
      symbol: selected.symbol,
      assetType: selected.assetType,
      shares: Number(shares),
      entryPrice: Number(entryPrice),
      entryDate,
      reasoning: reasoning.trim(),
    });
    setPositions(next);
    resetForm();
  }

  function startClose(position: Position) {
    setClosingId(position.id);
    setExitPriceInput(quotes.status === "ready" ? String(quotes.bySymbol[position.symbol]?.price ?? "") : "");
    setExitDateInput(todayISO());
  }

  function confirmClose() {
    if (!closingId || !exitPriceInput) return;
    setPositions(closePosition(closingId, Number(exitPriceInput), exitDateInput));
    setClosingId(null);
  }

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Open a position</h2>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted">
              Symbol
            </span>
            <SymbolSearch initialLabel={selected?.symbol ?? ""} onSelect={setSelected} />
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Shares</span>
            <input
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              className="w-28 rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              Entry price
            </span>
            <input
              type="number"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value)}
              className="w-28 rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              Entry date
            </span>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
            />
          </label>
        </div>
        <label className="mt-4 flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">
            Reasoning — why are you opening this position?
          </span>
          <textarea
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            rows={2}
            placeholder="e.g. Golden cross on the daily, RSI recovering from oversold, sector rotating in..."
            className="w-full max-w-2xl rounded-md border border-white/15 bg-panel px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-white/40"
          />
        </label>
        <button
          type="button"
          onClick={handleOpen}
          disabled={!selected || !shares || !entryPrice}
          className="mt-4 whitespace-nowrap rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Open position
        </button>
      </Panel>

      {hydrated && positions.length === 0 && (
        <Panel className="p-4 sm:p-6">
          <p className="text-sm text-muted">
            No positions yet — open one above. Positions are saved in this browser only, so they won&apos;t
            follow you to another device.
          </p>
        </Panel>
      )}

      {openPositions.length > 0 && (
        <AllocationPanel
          holdings={holdings}
          pricesLoading={quotes.status === "loading" || quotes.status === "idle"}
        />
      )}

      {openPositions.length > 0 && <MptPanel holdings={holdings} />}

      {openPositions.length > 0 && (
        <Panel className="p-4 sm:p-6">
          <h2 className="font-serif text-lg text-ink">Open positions</h2>
          {quotes.status === "error" && (
            <p className="mt-2 text-sm text-loss">Couldn&apos;t load current prices: {quotes.message}</p>
          )}
          <div className="mt-4 space-y-3">
            {openPositions.map((position) => {
              const quote = quotes.status === "ready" ? quotes.bySymbol[position.symbol] : undefined;
              const pnlPct = quote ? quote.price / position.entryPrice - 1 : null;
              const longHeld = isLongHeld(position);

              return (
                <div key={position.id} className="rounded-md border border-white/10 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-ink">{position.symbol}</span>
                      {hasShariahReference(position.symbol) && <ShariahBadge symbol={position.symbol} />}
                      {longHeld && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                          Long-held
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 font-mono text-sm">
                      <span className="text-muted">{position.shares} sh @ {position.entryPrice.toFixed(2)}</span>
                      <span className="text-ink">{quote ? quote.price.toFixed(2) : "—"}</span>
                      <span className={pnlPct === null ? "text-muted" : pnlPct >= 0 ? "text-gain" : "text-loss"}>
                        {pnlPct === null ? "—" : pct(pnlPct)}
                      </span>
                    </div>
                  </div>

                  {position.reasoning && longHeld && (
                    <div className="mt-3 rounded-md border border-white/10 bg-panel p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted">
                        Revisit — your original reasoning ({position.entryDate})
                      </p>
                      <p className="mt-1 text-sm text-ink">{position.reasoning}</p>
                      <p className="mt-1 text-xs text-muted">
                        Held {Math.floor((Date.now() - new Date(position.entryDate).getTime()) / 86_400_000)}{" "}
                        days so far — does the original thesis still hold, or has the setup changed?
                      </p>
                    </div>
                  )}
                  {position.reasoning && !longHeld && (
                    <p className="mt-2 text-xs text-muted">
                      <span className="font-medium uppercase tracking-wide">Reasoning:</span>{" "}
                      {position.reasoning}
                    </p>
                  )}

                  {closingId === position.id ? (
                    <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-white/10 pt-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-muted">Exit price</span>
                        <input
                          type="number"
                          value={exitPriceInput}
                          onChange={(e) => setExitPriceInput(e.target.value)}
                          className="w-24 rounded-md border border-white/15 bg-panel px-2 py-1 font-mono text-xs text-ink outline-none focus:border-white/40"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-muted">Exit date</span>
                        <input
                          type="date"
                          value={exitDateInput}
                          onChange={(e) => setExitDateInput(e.target.value)}
                          className="rounded-md border border-white/15 bg-panel px-2 py-1 font-mono text-xs text-ink outline-none focus:border-white/40"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={confirmClose}
                        className="whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-xs font-medium text-base hover:opacity-90"
                      >
                        Confirm close
                      </button>
                      <button
                        type="button"
                        onClick={() => setClosingId(null)}
                        className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-muted hover:bg-white/10 hover:text-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => startClose(position)}
                        className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted hover:bg-white/10 hover:text-ink"
                      >
                        Close position
                      </button>
                      <button
                        type="button"
                        onClick={() => setPositions(deletePosition(position.id))}
                        className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted hover:bg-white/10 hover:text-ink"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {closedPositions.length > 0 && (
        <Panel className="p-4 sm:p-6">
          <h2 className="font-serif text-lg text-ink">Closed positions</h2>
          <div className="mt-4 space-y-3">
            {closedPositions.map((position) => {
              const pnlPct = position.exitPrice! / position.entryPrice - 1;
              return (
                <div key={position.id} className="rounded-md border border-white/10 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-ink">{position.symbol}</span>
                      {hasShariahReference(position.symbol) && <ShariahBadge symbol={position.symbol} />}
                    </div>
                    <div className="flex items-center gap-4 font-mono text-sm">
                      <span className="text-muted">
                        {position.entryDate} @ {position.entryPrice.toFixed(2)} → {position.exitDate} @{" "}
                        {position.exitPrice!.toFixed(2)}
                      </span>
                      <span className={pnlPct >= 0 ? "text-gain" : "text-loss"}>{pct(pnlPct)}</span>
                    </div>
                  </div>

                  {position.reasoning ? (
                    <div className="mt-3 rounded-md border border-white/10 bg-panel p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted">
                        Revisit — your original reasoning
                      </p>
                      <p className="mt-1 text-sm text-ink">{position.reasoning}</p>
                      <p className="mt-1 text-xs text-muted">
                        {pnlPct >= 0
                          ? "This one worked out — did it work for the reason above, or for a different one?"
                          : "This one didn't work out — was the reasoning wrong, or was the timing/execution the problem?"}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-muted/60">No reasoning was recorded for this one.</p>
                  )}

                  <div className="mt-3 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setPositions(deletePosition(position.id))}
                      className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted hover:bg-white/10 hover:text-ink"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      )}
    </div>
  );
}
