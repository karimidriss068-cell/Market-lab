"use client";

import { INDICATOR_EXPLAINERS, type IndicatorSettings } from "@/lib/indicators";
import type { Bar } from "@/lib/marketdata/types";
import { InfoTooltip } from "./info-tooltip";

const OPTIONS: (keyof IndicatorSettings)[] = ["sma20", "sma50", "ema20", "rsi", "macd"];

export function IndicatorToggles({
  value,
  onChange,
  bars,
}: {
  value: IndicatorSettings;
  onChange: (next: IndicatorSettings) => void;
  /** Bars currently on screen — used to compute the tooltip's "current value on this chart" line. */
  bars: Bar[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted">
        Indicators
      </span>
      {OPTIONS.map((key) => {
        const active = value[key];
        const explainer = INDICATOR_EXPLAINERS[key];

        return (
          <InfoTooltip
            key={key}
            definition={explainer.definition}
            interpretation={bars.length > 0 ? explainer.interpret(bars) : undefined}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={active}
              onClick={() => onChange({ ...value, [key]: !active })}
              // cursor-help (not the plain pointer every other button uses)
              // signals there's more here than a click target — hovering
              // reveals the glossary tooltip.
              className={`cursor-help whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-sm transition-colors ${
                active ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
              }`}
            >
              {explainer.title}
              <sup className="ml-0.5 text-[0.6rem] text-muted/70">ⓘ</sup>
            </button>
          </InfoTooltip>
        );
      })}
    </div>
  );
}
