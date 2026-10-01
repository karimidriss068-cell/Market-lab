"use client";

import { InfoTooltip } from "@/components/dashboard/info-tooltip";

/** A term with a hover definition (+ optional computed interpretation) — the portfolio pages' version of the indicator pills' glossary. */
export function GlossaryTerm({
  term,
  definition,
  interpretation,
}: {
  term: string;
  definition: string;
  interpretation?: string;
}) {
  return (
    <InfoTooltip definition={definition} interpretation={interpretation} align="left">
      <span className="cursor-help">
        {term}
        <sup className="ml-0.5 text-[0.6rem] text-muted/70">ⓘ</sup>
      </span>
    </InfoTooltip>
  );
}
