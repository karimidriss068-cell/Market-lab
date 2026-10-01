"use client";

import type { DetectedPattern } from "@/lib/patterns";
import { PATTERN_EXPLAINERS } from "@/lib/patterns";

export function PatternPanel({
  pattern,
  onClose,
}: {
  pattern: DetectedPattern | null;
  onClose: () => void;
}) {
  if (!pattern) return null;
  const explainer = PATTERN_EXPLAINERS[pattern.type];

  return (
    <>
      {/* Backdrop — click to dismiss, same as clicking Close */}
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto border-l border-white/10 bg-panel2 p-4 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-serif text-xl text-ink">{explainer.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-sm text-muted hover:bg-white/10 hover:text-ink"
          >
            Close
          </button>
        </div>

        <dl className="mt-6 space-y-5 text-sm leading-relaxed">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              This instance
            </dt>
            <dd className="mt-1 text-ink">{pattern.confidence_note}</dd>
            <dd className="mt-1 font-mono text-xs text-muted">
              {pattern.startDate} → {pattern.endDate}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">What it is</dt>
            <dd className="mt-1 text-muted">{explainer.whatItIs}</dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              What it traditionally signals
            </dt>
            <dd className="mt-1 text-muted">{explainer.whatItSignals}</dd>
          </div>

          <div className="rounded-md border border-white/10 bg-panel p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink">
              Reliability &amp; what invalidates it
            </dt>
            <dd className="mt-2 text-muted">{explainer.reliability}</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
