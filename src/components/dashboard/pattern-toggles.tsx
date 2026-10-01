"use client";

import type { PatternSettings } from "@/lib/patterns";

const OPTIONS: { key: keyof PatternSettings; label: string }[] = [
  { key: "supportResistance", label: "S/R" },
  { key: "crossovers", label: "MA Cross" },
  { key: "trendlines", label: "Trendlines" },
];

export function PatternToggles({
  value,
  onChange,
}: {
  value: PatternSettings;
  onChange: (next: PatternSettings) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">
        Patterns
      </span>
      {OPTIONS.map((opt) => {
        const active = value[opt.key];
        return (
          <button
            key={opt.key}
            type="button"
            role="checkbox"
            aria-checked={active}
            onClick={() => onChange({ ...value, [opt.key]: !active })}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
              active ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
