"use client";

import { useLayoutEffect, useRef, useState } from "react";

const VIEWPORT_MARGIN = 8; // px of breathing room kept between the tooltip and the screen edge

/**
 * Wraps a trigger element (e.g. an indicator pill) with a hover/focus tooltip.
 *
 * It is `display: none` while closed, so an off-screen tooltip can never widen
 * the page. When it opens it measures itself and shifts sideways just enough to
 * stay inside the viewport — a fixed-width tooltip centred on a trigger near
 * the edge of a phone screen would otherwise hang off it.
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
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);
  const tipRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = tipRef.current;
    if (!open || !el) return;
    const rect = el.getBoundingClientRect();
    const naturalLeft = rect.left - shift; // where it would sit with no correction
    const naturalRight = rect.right - shift;
    const viewport = document.documentElement.clientWidth;
    let next = 0;
    if (naturalRight > viewport - VIEWPORT_MARGIN) next = viewport - VIEWPORT_MARGIN - naturalRight;
    if (naturalLeft + next < VIEWPORT_MARGIN) next = VIEWPORT_MARGIN - naturalLeft;
    if (next !== shift) setShift(next);
  }, [open, shift]);

  const base = align === "left" ? "0px" : "-50%";

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <span
        ref={tipRef}
        role="tooltip"
        data-open={open}
        style={{ transform: `translateX(calc(${base} + ${shift}px))` }}
        className={`pointer-events-none absolute bottom-full z-30 mb-2 w-72 max-w-[calc(100vw-1rem)] rounded-md border border-white/10 bg-panel2 p-3 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-muted shadow-lg ${
          align === "left" ? "left-0" : "left-1/2"
        } ${open ? "block" : "hidden"}`}
      >
        <p className="text-ink">{definition}</p>
        {interpretation && <p className="mt-2 border-t border-white/10 pt-2">{interpretation}</p>}
      </span>
    </span>
  );
}
