import type { BreadthResult } from "@/lib/marketOverview/types";

export function BreadthStats({ breadth }: { breadth: BreadthResult }) {
  const { advancers, decliners, unchanged, aboveSma50, sampleSize } = breadth;
  const total = advancers + decliners + unchanged;
  const advancerShare = total > 0 ? (advancers / total) * 100 : 0;
  const above50Pct = sampleSize > 0 ? (aboveSma50 / sampleSize) * 100 : 0;

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <div className="text-xs font-medium uppercase tracking-wide text-muted">
          Advancers vs. Decliners
        </div>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="font-mono text-2xl text-gain">{advancers}</span>
          <span className="text-sm text-muted">up</span>
          <span className="font-mono text-2xl text-loss">{decliners}</span>
          <span className="text-sm text-muted">down</span>
          {unchanged > 0 && (
            <span className="font-mono text-sm text-muted">({unchanged} flat)</span>
          )}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-gain" style={{ width: `${advancerShare}%` }} />
        </div>
      </div>

      <div>
        <div className="text-xs font-medium uppercase tracking-wide text-muted">
          % Above 50-Day Moving Average
        </div>
        <div className="mt-2 font-mono text-2xl text-white">{above50Pct.toFixed(0)}%</div>
        <p className="mt-1 text-xs text-muted">
          {above50Pct >= 50
            ? "More than half the sample is in an intermediate-term uptrend."
            : "Less than half the sample is in an intermediate-term uptrend."}
        </p>
      </div>
    </div>
  );
}
