"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { CandlestickChart } from "@/components/dashboard/candlestick-chart";
import { IndicatorToggles } from "@/components/dashboard/indicator-toggles";
import { PatternToggles } from "@/components/dashboard/pattern-toggles";
import { BREADTH_SAMPLE } from "@/lib/marketOverview/constituents";
import { DEFAULT_INDICATOR_SETTINGS, type IndicatorSettings } from "@/lib/indicators";
import { DEFAULT_PATTERN_SETTINGS, type PatternSettings } from "@/lib/patterns";
import type { Bar } from "@/lib/marketdata/types";
import { classifyDirection, evaluateSignals } from "@/lib/quiz/evaluate";
import { computeStats, readAttempts, recordAttempt, SIGNAL_LABELS } from "@/lib/quiz";
import type { Direction, QuizAttempt, SignalKey } from "@/lib/quiz";

const REVEAL_BARS = 12;
const MIN_HISTORY_BARS = 70; // enough runway for SMA50/RSI14 to have real values by the cutoff

type RoundState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "question"; symbol: string; visible: Bar[]; future: Bar[] }
  | { status: "revealed"; symbol: string; visible: Bar[]; future: Bar[]; actual: Direction; playedOut: SignalKey[] };

const DIRECTIONS: { key: Direction; label: string }[] = [
  { key: "up", label: "Up" },
  { key: "down", label: "Down" },
  { key: "sideways", label: "Sideways" },
];

function pickRandomSymbol(): string {
  return BREADTH_SAMPLE[Math.floor(Math.random() * BREADTH_SAMPLE.length)];
}

export function PracticeView() {
  const [round, setRound] = useState<RoundState>({ status: "loading" });
  const [predicted, setPredicted] = useState<Direction | null>(null);
  const [selectedSignals, setSelectedSignals] = useState<SignalKey[]>([]);
  const [indicators, setIndicators] = useState<IndicatorSettings>(DEFAULT_INDICATOR_SETTINGS);
  const [patterns, setPatterns] = useState<PatternSettings>(DEFAULT_PATTERN_SETTINGS);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    setAttempts(readAttempts());
  }, []);

  const loadQuestion = useCallback(() => {
    setRound({ status: "loading" });
    setPredicted(null);
    setSelectedSignals([]);

    const symbol = pickRandomSymbol();
    fetch(`/api/ohlcv?symbol=${symbol}&assetType=stock&interval=1day&range=5Y`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to fetch market data.");
        return body.bars as Bar[];
      })
      .then((bars) => {
        const minCutoff = MIN_HISTORY_BARS;
        const maxCutoff = bars.length - REVEAL_BARS - 1;
        if (maxCutoff <= minCutoff) {
          throw new Error(`Not enough history for ${symbol} to run a round — try again.`);
        }
        const cutoff = minCutoff + Math.floor(Math.random() * (maxCutoff - minCutoff));
        const visible = bars.slice(0, cutoff + 1);
        const future = bars.slice(cutoff + 1, cutoff + 1 + REVEAL_BARS);
        setRound({ status: "question", symbol, visible, future });
      })
      .catch((err: unknown) => {
        setRound({ status: "error", message: err instanceof Error ? err.message : "Something went wrong." });
      });
  }, []);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  function toggleSignal(signal: SignalKey) {
    setSelectedSignals((prev) => (prev.includes(signal) ? prev.filter((s) => s !== signal) : [...prev, signal]));
  }

  function handleReveal() {
    if (round.status !== "question" || !predicted) return;
    const { symbol, visible, future } = round;
    const actual = classifyDirection(visible[visible.length - 1].close, future[future.length - 1].close);
    const playedOut = evaluateSignals(visible, future, selectedSignals);

    setRound({ status: "revealed", symbol, visible, future, actual, playedOut });
    setAttempts(
      recordAttempt({
        symbol,
        predictedDirection: predicted,
        actualDirection: actual,
        correct: predicted === actual,
        selectedSignals,
        signalsThatPlayedOut: playedOut,
      })
    );
  }

  const stats = useMemo(() => computeStats(attempts), [attempts]);

  return (
    <div className="space-y-6">
      {stats.total > 0 && (
        <Panel className="p-4">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <span className="text-muted">
              <span className="font-mono text-ink">{stats.total}</span> attempts
            </span>
            <span className="text-muted">
              Accuracy{" "}
              <span className={`font-mono ${stats.accuracyPct >= 50 ? "text-gain" : "text-loss"}`}>
                {stats.accuracyPct.toFixed(0)}%
              </span>
            </span>
            {stats.bySignal.map((s) => (
              <span key={s.signal} className="text-xs text-muted">
                {SIGNAL_LABELS[s.signal as SignalKey] ?? s.signal}:{" "}
                <span className="font-mono text-ink">{s.hitRatePct.toFixed(0)}%</span> hit rate (
                {s.timesSelected})
              </span>
            ))}
          </div>
        </Panel>
      )}

      {round.status === "loading" && (
        <Panel className="p-4 sm:p-6">
          <p className="text-sm text-muted">Loading a random chart…</p>
        </Panel>
      )}

      {round.status === "error" && (
        <Panel className="p-4 sm:p-6">
          <p className="text-sm text-loss">{round.message}</p>
          <button
            type="button"
            onClick={loadQuestion}
            className="mt-3 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-base hover:opacity-90"
          >
            Try another symbol
          </button>
        </Panel>
      )}

      {(round.status === "question" || round.status === "revealed") && (
        <>
          <Panel className="p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg text-ink">
                What happens next? <span className="text-muted">({round.visible.length} bars shown)</span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <IndicatorToggles value={indicators} onChange={setIndicators} bars={round.visible} />
                <PatternToggles value={patterns} onChange={setPatterns} />
              </div>
            </div>
            <div className="mt-4">
              <CandlestickChart
                bars={round.status === "revealed" ? [...round.visible, ...round.future] : round.visible}
                timeVisible={false}
                indicators={indicators}
                patterns={patterns}
              />
            </div>
          </Panel>

          {round.status === "question" && (
            <Panel className="p-4 sm:p-6">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-muted">
                Your prediction
              </span>
              <div className="flex gap-2">
                {DIRECTIONS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setPredicted(d.key)}
                    className={`rounded-md border px-4 py-2 text-sm transition-colors ${
                      predicted === d.key
                        ? "border-white/40 bg-white/10 text-ink"
                        : "border-white/15 text-muted hover:bg-white/5 hover:text-ink"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <span className="mb-2 mt-6 block text-xs font-medium uppercase tracking-wide text-muted">
                Which signal(s) are you basing this on?
              </span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SIGNAL_LABELS) as SignalKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleSignal(key)}
                    className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                      selectedSignals.includes(key)
                        ? "border-white/40 bg-white/10 text-ink"
                        : "border-white/15 text-muted hover:bg-white/5 hover:text-ink"
                    }`}
                  >
                    {SIGNAL_LABELS[key]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleReveal}
                disabled={!predicted}
                className="mt-6 rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                Reveal outcome
              </button>
            </Panel>
          )}

          {round.status === "revealed" && (
            <Panel className="p-4 sm:p-6">
              <div className="flex items-baseline gap-3">
                <h2 className="font-serif text-lg text-ink">
                  Actual: <span className="capitalize">{round.actual}</span>
                </h2>
                <span className={`font-mono text-sm ${predicted === round.actual ? "text-gain" : "text-loss"}`}>
                  {predicted === round.actual ? "Correct" : "Incorrect"} — you said {predicted}
                </span>
              </div>

              {selectedSignals.length > 0 ? (
                <ul className="mt-4 space-y-1.5 text-sm">
                  {selectedSignals.map((signal) => {
                    const played = round.playedOut.includes(signal);
                    return (
                      <li key={signal} className="flex items-center gap-2">
                        <span className={played ? "text-gain" : "text-loss"}>{played ? "✓" : "✗"}</span>
                        <span className="text-ink">{SIGNAL_LABELS[signal]}</span>
                        <span className="text-xs text-muted">
                          {played ? "played out the way this signal classically predicts" : "didn't clearly play out here"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted">No signals were selected for this round.</p>
              )}

              <button
                type="button"
                onClick={loadQuestion}
                className="mt-6 rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90"
              >
                Next round
              </button>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
