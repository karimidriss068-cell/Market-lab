"use client";

import { useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { SymbolSearch } from "@/components/dashboard/symbol-search";
import { RANGE_OPTIONS, type RangeValue } from "@/lib/marketdata/ranges";
import {
  DEFAULT_INTERVAL,
  INTERVAL_OPTIONS,
  type IntervalValue,
} from "@/lib/marketdata/intervals";
import type { AssetType } from "@/lib/marketdata/assetTypes";
import type { Bar } from "@/lib/marketdata/types";
import {
  STRATEGIES,
  defaultParams,
  runBacktest,
  type BacktestResult,
} from "@/lib/backtest";
import { EquityCurveChart } from "./equity-curve-chart";

type RunState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; result: BacktestResult; symbol: string; barCount: number };

const pct = (n: number) => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(2)}%`;

const pillClass = (active: boolean) =>
  `whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
    active ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
  }`;

export function BacktestSandbox() {
  const [selected, setSelected] = useState<{ symbol: string; assetType: AssetType }>({
    symbol: "AAPL",
    assetType: "stock",
  });
  const [interval, setInterval] = useState<IntervalValue>(DEFAULT_INTERVAL);
  const [range, setRange] = useState<RangeValue>("5Y");
  const [strategyId, setStrategyId] = useState(STRATEGIES[0].id);
  const [paramValues, setParamValues] = useState<Record<string, number>>(
    defaultParams(STRATEGIES[0])
  );
  const [positionSizePct, setPositionSizePct] = useState(100);
  const [run, setRun] = useState<RunState>({ status: "idle" });

  const strategy = useMemo(
    () => STRATEGIES.find((s) => s.id === strategyId) ?? STRATEGIES[0],
    [strategyId]
  );

  function selectStrategy(id: string) {
    setStrategyId(id);
    const next = STRATEGIES.find((s) => s.id === id);
    if (next) setParamValues(defaultParams(next));
  }

  async function handleRun() {
    setRun({ status: "loading" });
    try {
      const res = await fetch(
        `/api/ohlcv?symbol=${encodeURIComponent(selected.symbol)}&assetType=${selected.assetType}&interval=${interval}&range=${range}`
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Failed to fetch market data.");
      const bars = body.bars as Bar[];
      if (bars.length === 0) throw new Error("No historical data for this symbol / range.");

      const result = runBacktest(bars, strategy, paramValues, {
        positionSizePct: positionSizePct / 100,
      });
      setRun({ status: "ready", result, symbol: selected.symbol, barCount: bars.length });
    } catch (err) {
      setRun({
        status: "error",
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <div className="flex flex-wrap items-start gap-6">
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted">
              Symbol
            </span>
            <SymbolSearch initialLabel={selected.symbol} onSelect={setSelected} />
          </div>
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
                className={pillClass(interval === opt.value)}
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
                className={pillClass(range === opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-6">
          <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-muted">
            Strategy
          </span>
          <div className="flex flex-wrap gap-2">
            {STRATEGIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectStrategy(s.id)}
                className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-sm transition-colors ${
                  strategyId === s.id
                    ? "border-white/40 bg-white/10 text-ink"
                    : "border-white/15 text-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">{strategy.description}</p>

          <div className="mt-4 flex flex-wrap gap-4">
            {strategy.params.map((p) => (
              <label key={p.key} className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase tracking-wide text-muted">
                  {p.label}
                </span>
                <input
                  type="number"
                  value={paramValues[p.key] ?? p.default}
                  min={p.min}
                  max={p.max}
                  step={p.step ?? 1}
                  onChange={(e) =>
                    setParamValues((prev) => ({
                      ...prev,
                      [p.key]: Number(e.target.value),
                    }))
                  }
                  className="w-28 rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
                />
              </label>
            ))}
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wide text-muted">
                Position size %
              </span>
              <input
                type="number"
                value={positionSizePct}
                min={1}
                max={100}
                step={1}
                onChange={(e) => setPositionSizePct(Number(e.target.value))}
                className="w-28 rounded-md border border-white/15 bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">
            % of available cash committed on each buy signal — the rest stays uninvested. Below
            100%, the strategy is deliberately not betting the whole account on one setup; it
            isn&apos;t a real volatility-based sizing model.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRun}
          disabled={run.status === "loading"}
          className="mt-6 whitespace-nowrap rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {run.status === "loading" ? "Running…" : "Run backtest"}
        </button>
      </Panel>

      {run.status === "error" && (
        <Panel className="p-4 sm:p-6">
          <p className="text-sm text-loss">{run.message}</p>
        </Panel>
      )}

      {run.status === "ready" && <Results run={run} />}
    </div>
  );
}

function Results({
  run,
}: {
  run: Extract<RunState, { status: "ready" }>;
}) {
  const { result, symbol, barCount } = run;
  const beatsBuyHold = result.totalReturn > result.buyHoldReturn;

  const stats: { label: string; value: string; tone?: "gain" | "loss" }[] = [
    {
      label: "Strategy return",
      value: pct(result.totalReturn),
      tone: result.totalReturn >= 0 ? "gain" : "loss",
    },
    {
      label: "Buy & hold return",
      value: pct(result.buyHoldReturn),
      tone: result.buyHoldReturn >= 0 ? "gain" : "loss",
    },
    {
      label: "Vs. buy & hold",
      value: pct(result.totalReturn - result.buyHoldReturn),
      tone: beatsBuyHold ? "gain" : "loss",
    },
    { label: "Trades", value: String(result.numTrades) },
    {
      label: "Win rate",
      value: result.numTrades === 0 ? "—" : `${(result.winRate * 100).toFixed(0)}%`,
    },
    { label: "Wins / losses", value: `${result.wins} / ${result.losses}` },
    {
      label: "Max drawdown",
      value: `-${(result.maxDrawdownPct * 100).toFixed(1)}%`,
      tone: result.maxDrawdownPct > 0 ? "loss" : undefined,
    },
    {
      label: "Drawdown length",
      value: result.maxDrawdownPct === 0 ? "—" : `${result.maxDrawdownDurationBars} bars`,
    },
  ];

  return (
    <>
      <Panel className="p-4 sm:p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg tracking-tight text-ink">
            {symbol} — results
          </h2>
          <span className="text-xs text-muted">{barCount} bars</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-xs uppercase tracking-wide text-muted">{s.label}</div>
              <div
                className={`mt-1 font-mono text-xl ${
                  s.tone === "gain" ? "text-gain" : s.tone === "loss" ? "text-loss" : "text-ink"
                }`}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {result.maxDrawdownPct > 0 && (
          <p className="mt-4 text-xs text-muted">
            Max drawdown is the largest peak-to-trough decline in strategy equity — a bigger
            drawdown means a harder period to have stayed invested through, even if the total
            return looks fine. Drawdown length is how many bars it took to get back to that prior
            peak (or the whole remaining period, if it never did).
          </p>
        )}
        {result.openPositionAtEnd && (
          <p className="mt-2 text-xs text-muted">
            Still holding at the end of the period — the strategy return includes that open
            position marked to the last close, and it is not counted as a completed trade.
          </p>
        )}
      </Panel>

      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg tracking-tight text-ink">Equity curve</h2>
        <p className="mt-1 text-sm text-muted">
          Both lines start at ${result.initialCapital.toLocaleString()}.
        </p>
        <div className="mt-4">
          <EquityCurveChart curve={result.equityCurve} />
        </div>
      </Panel>

      {result.trades.length > 0 && (
        <Panel className="p-4 sm:p-6">
          <h2 className="font-serif text-lg tracking-tight text-ink">Trades</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 pr-1.5 sm:pr-4 font-medium">Entry</th>
                  <th className="pb-2 pr-1.5 sm:pr-4 font-medium">Exit</th>
                  <th className="pb-2 pr-1.5 sm:pr-4 text-right font-medium">Entry px</th>
                  <th className="pb-2 pr-1.5 sm:pr-4 text-right font-medium">Exit px</th>
                  <th className="pb-2 text-right font-medium">Return</th>
                </tr>
              </thead>
              <tbody className="font-mono text-ink">
                {result.trades.map((t, i) => (
                  <tr key={i} className="border-t border-white/5">
                    <td className="py-1.5 pr-1.5 sm:pr-4">
                      {new Date(t.entryTime * 1000).toISOString().slice(0, 10)}
                    </td>
                    <td className="py-1.5 pr-1.5 sm:pr-4">
                      {new Date(t.exitTime * 1000).toISOString().slice(0, 10)}
                    </td>
                    <td className="py-1.5 pr-1.5 sm:pr-4 text-right">{t.entryPrice.toFixed(2)}</td>
                    <td className="py-1.5 pr-1.5 sm:pr-4 text-right">{t.exitPrice.toFixed(2)}</td>
                    <td
                      className={`py-1.5 text-right ${
                        t.returnPct >= 0 ? "text-gain" : "text-loss"
                      }`}
                    >
                      {pct(t.returnPct)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  );
}
