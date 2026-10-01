"use client";

/**
 * Wraps a trigger element (e.g. an indicator pill) with a hover tooltip.
 * Pure CSS show/hide (group-hover) — no JS state, no positioning library.
 */
export function InfoTooltip({
  definition,
  interpretation,
  align = "center",
  children,
}: {
  definition: string;
  /** Computed from the bars actually on screen — omitted while data hasn't loaded yet. */
  interpretation?: string;
  /** "left" anchors the tooltip's left edge to the trigger — use near the left edge of a container so it doesn't spill out. */
  align?: "center" | "left";
  children: React.ReactNode;
}) {
  return (
    <span className="group/tooltip relative inline-block">
      {children}
      <span className={`pointer-events-none absolute bottom-full z-30 mb-2 w-72 ${align === "left" ? "left-0" : "left-1/2 -translate-x-1/2"} rounded-md border border-white/10 bg-panel2 p-3 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-muted opacity-0 shadow-lg transition-opacity duration-100 group-hover/tooltip:opacity-100`}>
        <p className="text-ink">{definition}</p>
        {interpretation && <p className="mt-2 border-t border-white/10 pt-2">{interpretation}</p>}
      </span>
    </span>
  );
}
