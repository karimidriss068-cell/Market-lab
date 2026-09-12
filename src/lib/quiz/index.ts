"use client";

import { readLocal, writeLocal } from "@/lib/storage/local";
import type { QuizAttempt } from "./types";

export type { QuizAttempt, Direction, SignalKey } from "./types";
export { SIGNAL_LABELS } from "./types";

const KEY = "marketlab.quiz.attempts.v1";
const MAX_STORED_ATTEMPTS = 200; // keeps localStorage bounded; stats below are computed over whatever's kept

export function readAttempts(): QuizAttempt[] {
  return readLocal<QuizAttempt[]>(KEY, []);
}

export function recordAttempt(attempt: Omit<QuizAttempt, "id" | "timestamp">): QuizAttempt[] {
  const full: QuizAttempt = { ...attempt, id: crypto.randomUUID(), timestamp: Date.now() };
  const next = [...readAttempts(), full].slice(-MAX_STORED_ATTEMPTS);
  writeLocal(KEY, next);
  return next;
}

export interface QuizStats {
  total: number;
  correct: number;
  accuracyPct: number;
  /** Per-signal: how often picking it was actually right (it "played out") when selected. */
  bySignal: { signal: string; timesSelected: number; timesPlayedOut: number; hitRatePct: number }[];
}

export function computeStats(attempts: QuizAttempt[]): QuizStats {
  const total = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;

  const signalCounts = new Map<string, { selected: number; playedOut: number }>();
  for (const attempt of attempts) {
    for (const signal of attempt.selectedSignals) {
      const entry = signalCounts.get(signal) ?? { selected: 0, playedOut: 0 };
      entry.selected += 1;
      if (attempt.signalsThatPlayedOut.includes(signal)) entry.playedOut += 1;
      signalCounts.set(signal, entry);
    }
  }

  const bySignal = Array.from(signalCounts.entries()).map(([signal, c]) => ({
    signal,
    timesSelected: c.selected,
    timesPlayedOut: c.playedOut,
    hitRatePct: c.selected === 0 ? 0 : (c.playedOut / c.selected) * 100,
  }));

  return {
    total,
    correct,
    accuracyPct: total === 0 ? 0 : (correct / total) * 100,
    bySignal,
  };
}
