"use client";

import { useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { FLASHCARD_DECK, getCategories, shuffle } from "@/lib/flashcards";
import type { Flashcard, FlashcardCategory } from "@/lib/flashcards";

export function FlashcardsView({ termOfDay }: { termOfDay: Flashcard }) {
  const categories = useMemo(getCategories, []);

  const [categoryFilter, setCategoryFilter] = useState<FlashcardCategory | "all">("all");
  // Starts in deck order and is shuffled after mount: shuffling during render would
  // use Math.random on the server and again on the client, and the two would disagree.
  const [deck, setDeck] = useState(FLASHCARD_DECK);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  useEffect(() => {
    setDeck(shuffle(FLASHCARD_DECK));
  }, []);

  const filteredDeck = useMemo(
    () => (categoryFilter === "all" ? deck : deck.filter((c) => c.category === categoryFilter)),
    [deck, categoryFilter]
  );
  const current = filteredDeck[index % Math.max(filteredDeck.length, 1)];

  function selectCategory(category: FlashcardCategory | "all") {
    setCategoryFilter(category);
    setIndex(0);
    setFlipped(false);
  }

  function next() {
    if (!flipped) {
      setFlipped(true);
      return;
    }
    setReviewed((r) => r + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  function reshuffle() {
    setDeck(shuffle(FLASHCARD_DECK));
    setIndex(0);
    setFlipped(false);
  }

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Term of the day</h2>
        <p className="mt-1 text-xs text-muted">{termOfDay.category}</p>
        <p className="mt-3 font-mono text-base text-ink">{termOfDay.term}</p>
        <p className="mt-2 text-sm text-muted">{termOfDay.definition}</p>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg text-ink">Practice deck</h2>
          <span className="text-xs text-muted">{reviewed} reviewed this session</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => selectCategory("all")}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
              categoryFilter === "all" ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
            }`}
          >
            All ({FLASHCARD_DECK.length})
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => selectCategory(c)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                categoryFilter === c ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {current ? (
          <>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="mt-6 flex min-h-[180px] w-full flex-col items-center justify-center rounded-md border border-white/15 bg-panel p-4 sm:p-6 text-center transition-colors hover:border-white/30"
            >
              {!flipped ? (
                <>
                  <span className="text-xs uppercase tracking-wide text-muted">{current.category}</span>
                  <span className="mt-3 font-mono text-xl text-ink">{current.term}</span>
                  <span className="mt-4 text-xs text-muted/60">Tap to reveal definition</span>
                </>
              ) : (
                <span className="text-sm leading-relaxed text-ink">{current.definition}</span>
              )}
            </button>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted">
                Card {(index % filteredDeck.length) + 1} of {filteredDeck.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={reshuffle}
                  className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-muted hover:bg-white/10 hover:text-ink"
                >
                  Reshuffle
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="whitespace-nowrap rounded-md bg-white px-4 py-1.5 text-xs font-medium text-base hover:opacity-90"
                >
                  {flipped ? "Next card" : "Reveal"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="mt-6 text-sm text-muted">No cards in this category.</p>
        )}
      </Panel>
    </div>
  );
}
