"use client";

/**
 * Wraps a trigger element (e.g. an indicator pill) with a hover tooltip.
 * Pure CSS show/hide (group-hover) — no JS state, no positioning library.
 */
export function InfoTooltip({
  definition,
  interpretation,
  children,
}: {
  definition: string;
  /** Computed from the bars actually on screen — omitted while data hasn't loaded yet. */
  interpretation?: string;
  children: React.ReactNode;
}) {
  return (
    <span className="group/tooltip relative inline-block">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-72 -translate-x-1/2 rounded-md border border-white/10 bg-panel2 p-3 text-left text-xs leading-relaxed text-muted opacity-0 shadow-lg transition-opacity duration-100 group-hover/tooltip:opacity-100">
        <p className="text-ink">{definition}</p>
        {interpretation && <p className="mt-2 border-t border-white/10 pt-2">{interpretation}</p>}
      </span>
    </span>
  );
}
