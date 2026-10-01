"use client";

import { readLocal, writeLocal } from "@/lib/storage/local";
import { isComplete } from "./scoring";
import type { Answers } from "./types";

const KEY = "marketlab.riskprofile.v1";

/** Saved submitted answers, or null if none / the saved shape is no longer valid (e.g. questions changed). */
export function readSavedAnswers(): Answers | null {
  const saved = readLocal<Answers | null>(KEY, null);
  return saved && isComplete(saved) ? saved : null;
}

export function saveAnswers(answers: Answers): void {
  writeLocal(KEY, answers);
}

export function clearSavedAnswers(): void {
  writeLocal(KEY, null);
}
