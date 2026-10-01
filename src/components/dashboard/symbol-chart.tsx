"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { IChartApi } from "lightweight-charts";
import { CandlestickChart } from "./candlestick-chart";
import { exportChartSnapshot } from "@/lib/chartSnapshot";
import { PriceTicker } from "./price-ticker";
import { SymbolSearch } from "./symbol-search";
import { IndicatorToggles } from "./indicator-toggles";
import { PatternToggles } from "./pattern-toggles";
import { PatternPanel } from "./pattern-panel";
import { Panel } from "@/components/ui/panel";
import { DEFAULT_RANGE, RANGE_OPTIONS, type RangeValue } from "@/lib/marketdata/ranges";
import {
  DEFAULT_INTERVAL,
  INTERVAL_OPTIONS,
  isIntradayInterval,
  type IntervalValue,
} from "@/lib/marketdata/intervals";
import type { AssetType } from "@/lib/marketdata/assetTypes";
import type { Bar } from "@/lib/marketdata/types";
import type { Quote } from "@/lib/marketdata/provider";
import { DEFAULT_INDICATOR_SETTINGS, type IndicatorSettings } from "@/lib/indicators";
import {
  DEFAULT_PATTERN_SETTINGS,
  detectSupportResistance,
  selectDisplayedSupportResistance,
  detectCrossovers,
  detectTrendlineBreaks,
  type PatternSettings,
  type DetectedPattern,
} from "@/lib/patterns";

type BarsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; bars: Bar[] };

type QuoteState = { status: "loading" | "error" } | { status: "ready"; quote: Quote };

const DEFAULT_SYMBOL = { symbol: "AAPL", assetType: "stock" as AssetType };

export function SymbolChart() {
  const [selected, setSelected] = useState<{ symbol: string; assetType: AssetType }>(
    DEFAULT_SYMBOL
  );
  const [interval, setInterval] = useState<IntervalValue>(DEFAULT_INTERVAL);
  const [range, setRange] = useState<RangeValue>(DEFAULT_RANGE);
  const [indicators, setIndicators] = useState<IndicatorSettings>(DEFAULT_INDICATOR_SETTINGS);
  const [patterns, setPatterns] = useState<PatternSettings>(DEFAULT_PATTERN_SETTINGS);
  const [selectedPattern, setSelectedPattern] = useState<DetectedPattern | null>(null);
  const [barsState, setBarsState] = useState<BarsState>({ status: "loading" });
  const [quoteState, setQuoteState] = useState<QuoteState>({ status: "loading" });
  const chartApiRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    let cancelled = false;
    setBarsState({ status: "loading" });
    setSelectedPattern(null); // close any open panel — it referenced the previous chart's data

    fetch(
      `/api/ohlcv?symbol=${encodeURIComponent(selected.symbol)}&assetType=${selected.assetType}&interval=${interval}&range=${range}`
    )
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to fetch market data.");
        return body.bars as Bar[];
      })
      .then((bars) => {
        if (!cancelled) setBarsState({ status: "ready", bars });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setBarsState({
            status: "error",
            message: err instanceof Error ? err.message : "Failed to fetch market data.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selected, interval, range]);

  useEffect(() => {
    let cancelled = false;
    setQuoteState({ status: "loading" });

    fetch(`/api/quote?symbol=${encodeURIComponent(selected.symbol)}&assetType=${selected.assetType}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to fetch quote.");
        return body as Quote;
      })
      .then((quote) => {
        if (!cancelled) setQuoteState({ status: "ready", quote });
      })
      .catch(() => {
        if (!cancelled) setQuoteState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  // Tells the user, per active pattern toggle, whether anything was found in
  // the current window — an empty overlay is otherwise indistinguishable
  // from a broken one. Also doubles as the discoverability hint for the
  // click-to-open reliability panel, since the annotations themselves carry
  // no "click me" affordance on the canvas.
  const patternSummary = useMemo(() => {
    if (barsState.status !== "ready" || barsState.bars.length === 0) return [];
    const bars = barsState.bars;
    const lines: string[] = [];

    if (patterns.supportResistance) {
      const { shown, total } = selectDisplayedSupportResistance(detectSupportResistance(bars));
      const n = shown.length;
      lines.push(
        n === 0
          ? "No support/resistance levels found in this range."
          : total > n
            ? `${n} strongest support/resistance level${n === 1 ? "" : "s"} shown of ${total} detected — click a dashed line for details.`
            : `${n} support/resistance level${n === 1 ? "" : "s"} found — click a dashed line for details.`
      );
    }
    if (patterns.crossovers) {
      const n = detectCrossovers(bars).length;
      lines.push(
        n > 0
          ? `${n} moving-average cross${n === 1 ? "" : "es"} found — click a marker for details.`
          : "No golden/death cross in this range (needs both the 50- and 200-period SMA to be available, and to actually cross)."
      );
    }
    if (patterns.trendlines) {
      const n = detectTrendlineBreaks(bars).length;
      lines.push(
        n > 0
          ? `${n} trendline break${n === 1 ? "" : "s"} found — click a marker or line for details.`
          : "No trendline break in this range yet."
      );
    }
    return lines;
  }, [barsState, patterns]);

  function handleExport() {
    const chart = chartApiRef.current;
    if (!chart || quoteState.status !== "ready") return;
    const { quote } = quoteState;
    const isUp = quote.change >= 0;
    exportChartSnapshot(chart.takeScreenshot(), {
      title: `${quote.symbol} — ${quote.price.toFixed(2)}`,
      subtitle: `${isUp ? "+" : ""}${quote.change.toFixed(2)} (${isUp ? "+" : ""}${quote.changePercent.toFixed(2)}%)  ·  ${interval} / ${range}`,
      caption: patternSummary.length > 0 ? patternSummary.join("  ·  ") : undefined,
      filename: `market-lab-${quote.symbol}-${new Date().toISOString().slice(0, 10)}.png`,
    });
  }

  return (
    <Panel className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SymbolSearch initialLabel={selected.symbol} onSelect={setSelected} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">
            Interval
          </span>
          {INTERVAL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setInterval(opt.value)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
                interval === opt.value
                  ? "bg-white text-base"
                  : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">
            Range
          </span>
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
                range === opt.value
                  ? "bg-white text-base"
                  : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <IndicatorToggles
          value={indicators}
          onChange={setIndicators}
          bars={barsState.status === "ready" ? barsState.bars : []}
        />
        <PatternToggles value={patterns} onChange={setPatterns} />
      </div>

      {patternSummary.length > 0 && (
        <p className="mt-2 text-xs text-muted">{patternSummary.join("  ·  ")}</p>
      )}

      <div className="mt-6 border-t border-white/10 pt-6">
        {quoteState.status === "ready" && <PriceTicker quote={quoteState.quote} />}
        {quoteState.status === "error" && (
          <p className="text-xs text-muted">
            Couldn&apos;t load a live quote for {selected.symbol} — the chart below may still work
            off historical data.
          </p>
        )}

        <div className="mt-4">
          {barsState.status === "loading" && (
            <p className="text-sm text-muted">Loading {selected.symbol}…</p>
          )}
          {barsState.status === "error" && (
            <p className="text-sm text-loss">
              Couldn&apos;t load {selected.symbol}: {barsState.message}
            </p>
          )}
          {barsState.status === "ready" && barsState.bars.length === 0 && (
            <p className="text-sm text-muted">No data returned for {selected.symbol}.</p>
          )}
          {barsState.status === "ready" && barsState.bars.length > 0 && (
            <CandlestickChart
              bars={barsState.bars}
              timeVisible={isIntradayInterval(interval)}
              indicators={indicators}
              patterns={patterns}
              onPatternClick={setSelectedPattern}
              onChartApi={(api) => {
                chartApiRef.current = api;
              }}
            />
          )}
        </div>

        {barsState.status === "ready" && barsState.bars.length > 0 && (
          <button
            type="button"
            onClick={handleExport}
            disabled={quoteState.status !== "ready"}
            className="mt-3 whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted hover:bg-white/10 hover:text-ink disabled:opacity-40"
          >
            Export chart as image
          </button>
        )}
      </div>

      <PatternPanel pattern={selectedPattern} onClose={() => setSelectedPattern(null)} />
    </Panel>
  );
}
