import { FLASHCARD_DECK } from "./deck";
import type { Flashcard, FlashcardCategory } from "./types";

export type { Flashcard, FlashcardCategory } from "./types";
export { FLASHCARD_DECK } from "./deck";

export function getCategories(): FlashcardCategory[] {
  return Array.from(new Set(FLASHCARD_DECK.map((c) => c.category)));
}

/**
 * Deterministic by calendar date (UTC) rather than random, so "today's
 * term" is the same card for everyone all day and changes once a day —
 * the point of a "term of the day" feature.
 */
export function getTermOfTheDay(date: Date = new Date()): Flashcard {
  const dayOfYear = Math.floor(
    (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
      Date.UTC(date.getUTCFullYear(), 0, 0)) /
      86_400_000
  );
  return FLASHCARD_DECK[dayOfYear % FLASHCARD_DECK.length];
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
