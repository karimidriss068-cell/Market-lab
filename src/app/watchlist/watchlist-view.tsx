"use client";

import { useEffect, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { SymbolSearch } from "@/components/dashboard/symbol-search";
import { ShariahBadge } from "@/components/shariah/shariah-badge";
import { hasShariahReference, getShariahScreen } from "@/lib/shariah";
import { addToWatchlist, readWatchlist, removeFromWatchlist } from "@/lib/watchlist";
import type { WatchlistItem } from "@/lib/watchlist";
import type { SimpleQuote } from "@/lib/marketOverview";

type QuotesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; bySymbol: Record<string, SimpleQuote> };

const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

export function WatchlistView() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [quotes, setQuotes] = useState<QuotesState>({ status: "idle" });
  const [shariahFilter, setShariahFilter] = useState<"all" | "compliant" | "hide_non_compliant">(
    "all"
  );
  const [hydrated, setHydrated] = useState(false);

  // Read localStorage after mount only — server-rendered HTML can't know
  // the client's stored list, and reading it during render would mismatch.
  useEffect(() => {
    setItems(readWatchlist());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || items.length === 0) {
      setQuotes({ status: "idle" });
      return;
    }
    let cancelled = false;
    setQuotes({ status: "loading" });

    fetch("/api/watchlist-quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbols: items.map((i) => i.symbol) }),
    })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to fetch quotes.");
        return body.quotes as SimpleQuote[];
      })
      .then((list) => {
        if (cancelled) return;
        const bySymbol = Object.fromEntries(list.map((q) => [q.symbol, q]));
        setQuotes({ status: "ready", bySymbol });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setQuotes({
          status: "error",
          message: err instanceof Error ? err.message : "Failed to fetch quotes.",
        });
      });

    return () => {
      cancelled = true;
    };
    // items.length + a stable join, not the items array reference, so
    // re-adding after a remove doesn't skip a refetch due to a stale closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, items.map((i) => i.symbol).join(",")]);

  function handleAdd(result: { symbol: string; assetType: (typeof items)[number]["assetType"] }) {
    setItems(addToWatchlist(result));
  }

  function handleRemove(symbol: string) {
    setItems(removeFromWatchlist(symbol));
  }

  const visibleItems = items.filter((item) => {
    if (shariahFilter === "all") return true;
    const screen = getShariahScreen(item.symbol);
    if (shariahFilter === "compliant") return screen?.status === "compliant";
    if (shariahFilter === "hide_non_compliant") return screen?.status !== "non_compliant";
    return true;
  });

  return (
    <div className="space-y-6">
      <Panel className="p-6">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted">
          Add a symbol
        </span>
        <SymbolSearch initialLabel="" onSelect={handleAdd} />
      </Panel>

      {hydrated && items.length === 0 && (
        <Panel className="p-6">
          <p className="text-sm text-muted">
            Your watchlist is empty — search for a symbol above to add it. Saved locally in this
            browser, not synced across devices yet.
          </p>
        </Panel>
      )}

      {items.length > 0 && (
        <Panel className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-lg text-ink">
              {items.length} symbol{items.length === 1 ? "" : "s"}
            </h2>
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">
                Shariah filter
              </span>
              {(
                [
                  { key: "all", label: "All" },
                  { key: "compliant", label: "Compliant only" },
                  { key: "hide_non_compliant", label: "Hide non-compliant" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setShariahFilter(opt.key)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                    shariahFilter === opt.key
                      ? "bg-white text-base"
                      : "text-muted hover:bg-white/10 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {quotes.status === "loading" && (
            <p className="mt-4 text-xs text-muted">
              Loading quotes… batches of 8 symbols, paced ~1/minute on the free tier — this can
              take a minute for a longer list.
            </p>
          )}
          {quotes.status === "error" && (
            <p className="mt-4 text-sm text-loss">Couldn&apos;t load quotes: {quotes.message}</p>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 pr-4 font-medium">Symbol</th>
                  <th className="pb-2 pr-4 text-right font-medium">Price</th>
                  <th className="pb-2 pr-4 text-right font-medium">Change</th>
                  <th className="pb-2 pr-4 font-medium">Shariah</th>
                  <th className="pb-2 font-medium" />
                </tr>
              </thead>
              <tbody className="font-mono text-ink">
                {visibleItems.map((item) => {
                  const quote = quotes.status === "ready" ? quotes.bySymbol?.[item.symbol] : undefined;
                  return (
                    <tr key={item.symbol} className="border-t border-white/5">
                      <td className="py-2 pr-4 font-sans font-medium">{item.symbol}</td>
                      <td className="py-2 pr-4 text-right">
                        {quote ? quote.price.toFixed(2) : "—"}
                      </td>
                      <td
                        className={`py-2 pr-4 text-right ${
                          quote
                            ? quote.changePercent >= 0
                              ? "text-gain"
                              : "text-loss"
                            : "text-muted"
                        }`}
                      >
                        {quote ? pct(quote.changePercent) : "—"}
                      </td>
                      <td className="py-2 pr-4">
                        {hasShariahReference(item.symbol) ? (
                          <ShariahBadge symbol={item.symbol} />
                        ) : (
                          <span className="font-sans text-xs text-muted/50">No screen</span>
                        )}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemove(item.symbol)}
                          className="rounded px-2 py-1 font-sans text-xs text-muted hover:bg-white/10 hover:text-ink"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
