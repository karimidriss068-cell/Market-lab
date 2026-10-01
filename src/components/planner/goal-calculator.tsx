"use client";

import { useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { Disclaimer } from "@/components/ui/disclaimer";
import { GlossaryTerm } from "@/components/portfolio/glossary-term";
import { GrowthChart } from "./growth-chart";
import { parseInputs, project, type RawInputs } from "@/lib/planner";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const SCENARIO_GAP = 0.02; // the dashed "2 points lower / higher" lines

const FIELDS: {
  key: keyof RawInputs;
  label: string;
  suffix?: string;
  prefix?: string;
  step: string;
  glossary?: { definition: string };
}[] = [
  { key: "startingAmount", label: "Starting amount", prefix: "$", step: "1000" },
  { key: "monthlyContribution", label: "Monthly contribution", prefix: "$", step: "50" },
  {
    key: "annualReturnPct",
    label: "Expected annual return",
    suffix: "%",
    step: "0.5",
    glossary: {
      definition:
        "The yearly growth rate you're ASSUMING, not a promise. Real investments swing up and down — this calculator applies one steady rate every year, which no real portfolio delivers.",
    },
  },
  { key: "years", label: "Time horizon", suffix: "years", step: "1" },
];

export function GoalCalculator() {
  const [raw, setRaw] = useState<RawInputs>({
    startingAmount: "10000",
    monthlyContribution: "500",
    annualReturnPct: "7",
    years: "20",
  });

  const parsed = useMemo(() => parseInputs(raw), [raw]);
  const model = useMemo(() => {
    if (!parsed.ok) return null;
    const { input } = parsed;
    return {
      input,
      base: project(input),
      low: project({ ...input, annualReturn: input.annualReturn - SCENARIO_GAP }),
      high: project({ ...input, annualReturn: input.annualReturn + SCENARIO_GAP }),
    };
  }, [parsed]);

  const errors = parsed.ok ? {} : parsed.errors;

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Goal-planning calculator</h2>
        <Disclaimer className="mt-3">
          This is compound-growth arithmetic on assumptions you choose — not a prediction of what any
          investment will do. It ignores inflation, taxes and fees.
        </Disclaimer>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map((f) => {
            const err = errors[f.key];
            return (
              <label key={f.key} className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase tracking-wide text-muted">
                  {f.glossary ? (
                    <GlossaryTerm term={f.label} definition={f.glossary.definition} />
                  ) : (
                    f.label
                  )}
                </span>
                <span className="flex items-center gap-1.5">
                  {f.prefix && <span className="text-sm text-muted">{f.prefix}</span>}
                  <input
                    type="number"
                    inputMode="decimal"
                    step={f.step}
                    value={raw[f.key]}
                    onChange={(e) => setRaw({ ...raw, [f.key]: e.target.value })}
                    aria-label={f.label}
                    aria-invalid={err ? true : undefined}
                    className={`w-full rounded-md border bg-panel px-2.5 py-1.5 font-mono text-sm text-ink outline-none focus:border-white/40 ${
                      err ? "border-loss" : "border-white/15"
                    }`}
                  />
                  {f.suffix && <span className="text-sm text-muted">{f.suffix}</span>}
                </span>
                {err && (
                  <span role="alert" className="text-xs text-loss">
                    {err}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </Panel>

      {model && (
        <Panel className="p-4 sm:p-6" >
          <div className="grid gap-6 sm:grid-cols-3" data-testid="summary">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-muted">
                <GlossaryTerm
                  term="Projected ending balance"
                  definition="Where the balance lands after the time horizon if every month's growth and contribution goes exactly as assumed."
                  interpretation="Contributions go in at the end of each month, after that month's growth. Result is in today's nominal dollars — it isn't adjusted for inflation."
                />
              </div>
              <div className="mt-1 font-mono text-3xl text-ink" data-testid="ending-balance">
                {usd(model.base.endingBalance)}
              </div>
              <p className="mt-1 text-xs text-muted">
                What this plan grows to after {model.input.years} year{model.input.years === 1 ? "" : "s"} at{" "}
                {(model.input.annualReturn * 100).toFixed(1)}% a year.
              </p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-muted">Money you put in</div>
              <div className="mt-1 font-mono text-3xl text-ink" data-testid="total-contributed">
                {usd(model.base.totalContributed)}
              </div>
              <p className="mt-1 text-xs text-muted">Starting amount plus every monthly contribution.</p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-muted">
                <GlossaryTerm
                  term="Growth from returns"
                  definition="The part of the ending balance that came from investment growth rather than from money you added. Over long horizons, growth earning its own growth (compounding) is usually the biggest part."
                  interpretation={
                    model.base.endingBalance > 0
                      ? `${((model.base.growth / model.base.endingBalance) * 100).toFixed(0)}% of the ending balance is growth; the rest is your own contributions.`
                      : undefined
                  }
                />
              </div>
              <div className={`mt-1 font-mono text-3xl ${model.base.growth >= 0 ? "text-gain" : "text-loss"}`} data-testid="growth">
                {usd(model.base.growth)}
              </div>
              <p className="mt-1 text-xs text-muted">Ending balance minus what you put in.</p>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-6">
            <GrowthChart base={model.base.points} low={model.low.points} high={model.high.points} />
            <p className="mt-3 text-xs text-muted" data-testid="scenario-note">
              Dashed lines show the same plan at {((model.input.annualReturn - SCENARIO_GAP) * 100).toFixed(1)}% and{" "}
              {((model.input.annualReturn + SCENARIO_GAP) * 100).toFixed(1)}% — ending at{" "}
              {usd(model.low.endingBalance)} and {usd(model.high.endingBalance)}. A couple of points of return
              changes the outcome a lot over decades, and real returns vary year to year around any average.
            </p>
          </div>
        </Panel>
      )}
    </div>
  );
}
