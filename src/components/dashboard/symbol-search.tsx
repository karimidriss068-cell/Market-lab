"use client";

import { useEffect, useRef, useState } from "react";
import type { AssetType } from "@/lib/marketdata/assetTypes";
import { AssetTypeTag } from "./asset-type-tag";

interface SearchResult {
  symbol: string;
  name: string;
  assetType: AssetType;
  exchange: string | null;
}

export function SymbolSearch({
  initialLabel,
  onSelect,
}: {
  initialLabel: string;
  onSelect: (result: { symbol: string; assetType: AssetType }) => void;
}) {
  const [query, setQuery] = useState(initialLabel);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  // Only text the user typed should trigger a search. `query` is also set
  // programmatically (the pre-filled initialLabel, and the chosen symbol in
  // select()) — searching for those just re-opens the dropdown over the
  // controls below the box, right after the user already got what they wanted.
  const userTypedRef = useRef(false);

  // Debounced search-as-you-type — Twelve Data's free tier is 8 req/min,
  // so firing on every keystroke would burn through it in a few words.
  useEffect(() => {
    if (!userTypedRef.current) return;
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      setResults([]);
      setOpen(false);
      return;
    }

    let cancelled = false;
    const timeout = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`)
        .then((res) => res.json())
        .then((body) => {
          if (!cancelled && userTypedRef.current) {
            setResults(body.results ?? []);
            setOpen(true);
            setHighlighted(0);
          }
        })
        .catch(() => {
          if (!cancelled) setResults([]);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function select(result: SearchResult) {
    userTypedRef.current = false;
    onSelect({ symbol: result.symbol, assetType: result.assetType });
    setQuery(result.symbol);
    setOpen(false);
    // Clear the stale result list, not just close the dropdown — otherwise
    // refocusing this input later (e.g. clicking back into it) reopens the
    // dropdown via onFocus with the PREVIOUS search's results still in it,
    // and pressing Enter at that point silently re-fires onSelect for
    // whatever was previously chosen instead of doing nothing. Found via
    // testing the multi-watchlist feature: it re-added an already-selected
    // symbol into whichever list happened to be active by then.
    setResults([]);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(results[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-80">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          userTypedRef.current = true;
          setQuery(e.target.value);
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search stocks, ETFs, funds, crypto…"
        className="w-full rounded-md border border-white/15 bg-panel px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-white/40"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-white/10 bg-panel2 shadow-lg">
          {results.map((r, i) => (
            <li key={`${r.assetType}-${r.symbol}-${r.exchange ?? ""}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(r)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors ${
                  i === highlighted ? "bg-white/10 text-ink" : "text-muted hover:bg-white/5"
                }`}
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="shrink-0 font-mono text-ink">{r.symbol}</span>
                  <span className="truncate text-xs">{r.name}</span>
                </span>
                <AssetTypeTag assetType={r.assetType} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
