"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { Disclaimer } from "@/components/ui/disclaimer";
import { GlossaryTerm } from "@/components/portfolio/glossary-term";
import {
  MODELS,
  QUESTIONS,
  isComplete,
  scoreRiskProfile,
  type Answers,
  type Band,
  type Dimension,
} from "@/lib/riskProfile";
import { clearSavedAnswers, readSavedAnswers, saveAnswers } from "@/lib/riskProfile/storage";

const SECTIONS: { dimension: Dimension; heading: string; term: string; definition: string }[] = [
  {
    dimension: "tolerance",
    heading: "How you'd react",
    term: "Risk tolerance",
    definition:
      "Your willingness to see your investments drop — how you'd feel and what you'd actually do when the number on the screen falls. It's about temperament, and it's easy to overestimate until a real drop happens.",
  },
  {
    dimension: "capacity",
    heading: "What your situation can absorb",
    term: "Risk capacity",
    definition:
      "Your ability to take a loss without it damaging your life — set by your timeline, savings cushion, and how much of your money this is. It's about circumstances, not feelings, and it can be low even when tolerance is high.",
  },
];

const BAND_LABEL: Record<Band, string> = { conservative: "Conservative", moderate: "Moderate", aggressive: "Aggressive" };

export function RiskQuestionnaire() {
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState<Answers | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Restore a previously submitted result, if any.
  useEffect(() => {
    const saved = readSavedAnswers();
    if (saved) {
      setAnswers(saved);
      setSubmitted(saved);
    }
  }, []);

  const answered = QUESTIONS.filter((q) => answers[q.id] !== undefined).length;
  const complete = isComplete(answers);
  const result = useMemo(() => (submitted ? scoreRiskProfile(submitted) : null), [submitted]);
  const dirty = submitted !== null && JSON.stringify(submitted) !== JSON.stringify(answers);

  function submit() {
    if (!complete) return;
    saveAnswers(answers);
    setSubmitted(answers);
    // Bring the result into view on short screens; harmless if already visible.
    setTimeout(() => resultRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }), 50);
  }

  function retake() {
    clearSavedAnswers();
    setAnswers({});
    setSubmitted(null);
  }

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Risk-tolerance questionnaire</h2>
        <Disclaimer className="mt-3">
          The result is one of three generic example mixes used to illustrate what different risk levels
          tend to look like. It is not a recommendation of what you should hold, and a short quiz can&apos;t
          capture your real circumstances.
        </Disclaimer>

        <div className="mt-6 space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.dimension} aria-label={section.heading}>
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
                {section.heading} · <GlossaryTerm term={section.term} definition={section.definition} />
              </h3>
              <div className="mt-4 space-y-6">
                {QUESTIONS.filter((q) => q.dimension === section.dimension).map((q) => (
                  <fieldset key={q.id}>
                    <legend className="text-sm text-ink">{q.text}</legend>
                    <div className="mt-2 space-y-1.5">
                      {q.options.map((opt, i) => {
                        const checked = answers[q.id] === i;
                        return (
                          <label
                            key={opt.label}
                            className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 text-sm transition-colors ${
                              checked
                                ? "border-white/40 bg-white/10 text-ink"
                                : "border-white/10 text-muted hover:bg-white/5 hover:text-ink"
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={checked}
                              onChange={() => setAnswers({ ...answers, [q.id]: i })}
                              className="mt-0.5 accent-white"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={submit}
            disabled={!complete}
            className="rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {submitted ? "Update my result" : "See my example allocation"}
          </button>
          <span className="text-xs text-muted" data-testid="progress">
            {answered} of {QUESTIONS.length} answered
          </span>
          {submitted && (
            <button
              type="button"
              onClick={retake}
              className="rounded-md px-3 py-1.5 text-xs text-muted hover:bg-white/10 hover:text-ink"
            >
              Start over
            </button>
          )}
        </div>
      </Panel>

      {result && (
        <div ref={resultRef}>
          <Panel className="p-4 sm:p-6">
            <Disclaimer>
              This is a generic example, not advice for you. Real allocation decisions also depend on taxes,
              existing holdings, goals and circumstances this quiz doesn&apos;t see — a licensed financial
              professional can weigh those.
            </Disclaimer>
            {dirty && (
              <p className="mt-3 text-xs text-muted" data-testid="dirty-note">
                You&apos;ve changed answers since this result — press &ldquo;Update my result&rdquo; to refresh it.
              </p>
            )}

            <div className={dirty ? "opacity-50" : ""} data-testid="result">
              <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted">Example model for your answers</p>
              <h2 className="mt-1 font-serif text-2xl text-ink" data-testid="result-title">
                {MODELS[result.band].title} — {MODELS[result.band].stocksPct}/{MODELS[result.band].bondsPct}{" "}
                <span className="text-base text-muted">stocks / bonds</span>
              </h2>

              <div
                className="mt-4 flex h-8 w-full overflow-hidden rounded-md text-xs"
                role="img"
                aria-label={`${MODELS[result.band].stocksPct}% stocks, ${MODELS[result.band].bondsPct}% bonds`}
              >
                <div className="flex items-center justify-center bg-white font-mono text-base" style={{ width: `${MODELS[result.band].stocksPct}%` }}>
                  {MODELS[result.band].stocksPct}% stocks
                </div>
                <div className="flex items-center justify-center bg-white/20 font-mono text-ink" style={{ width: `${MODELS[result.band].bondsPct}%` }}>
                  {MODELS[result.band].bondsPct}% bonds
                </div>
              </div>

              <p className="mt-4 text-sm text-ink">{MODELS[result.band].summary}</p>
              <p className="mt-2 text-sm text-muted">{MODELS[result.band].tradeoff}</p>

              <div className="mt-6 rounded-md border border-white/10 bg-panel p-4" data-testid="how-reached">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted">How this was reached</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  <li>
                    <span className="text-ink">Risk tolerance (how you&apos;d react):</span> {BAND_LABEL[result.toleranceBand]}
                  </li>
                  <li>
                    <span className="text-ink">Risk capacity (what your situation can absorb):</span> {BAND_LABEL[result.capacityBand]}
                  </li>
                </ul>
                <p className="mt-3 text-sm text-muted" data-testid="limited-by">
                  {result.limitedBy === "both"
                    ? "Both point to the same level."
                    : result.limitedBy === "capacity"
                      ? "Your situation is more cautious than your temperament, so the model follows your situation: being willing to take a loss doesn't help if you can't afford one."
                      : "Your temperament is more cautious than your situation, so the model follows your temperament: a mix you'd abandon in a downturn isn't a mix that works."}
                </p>
                {result.notes.map((n, i) => (
                  <p key={i} className="mt-2 text-sm text-ink" data-testid="note">
                    {n}
                  </p>
                ))}
              </div>

              <div className="mt-6">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted">The three example mixes</h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(Object.keys(MODELS) as Band[]).map((b) => (
                    <li
                      key={b}
                      className={`rounded-md border px-3 py-2 text-sm ${
                        b === result.band ? "border-white/40 text-ink" : "border-white/10 text-muted"
                      }`}
                    >
                      <span className="font-medium">{MODELS[b].title}</span>
                      <span className="ml-2 font-mono text-xs">
                        {MODELS[b].stocksPct}/{MODELS[b].bondsPct}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
