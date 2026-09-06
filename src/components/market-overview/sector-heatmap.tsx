import type { SectorHeatmapEntry } from "@/lib/marketOverview/types";
import { GAIN, LOSS } from "@/components/dashboard/chart-colors";

// Color intensity (not hue) carries magnitude — stays inside the
// black/white/navy + gain/loss system rather than introducing a separate
// heatmap color scale.
function heatmapBackground(changePercent: number): string {
  const clamped = Math.max(-3, Math.min(3, changePercent));
  const intensity = Math.abs(clamped) / 3; // 0..1
  const alphaHex = Math.round((0.18 + intensity * 0.62) * 255)
    .toString(16)
    .padStart(2, "0");
  const base = changePercent >= 0 ? GAIN : LOSS;
  return `${base}${alphaHex}`;
}

export function SectorHeatmap({ sectors }: { sectors: SectorHeatmapEntry[] }) {
  const sorted = [...sectors].sort((a, b) => b.weight - a.weight);

  return (
    <div className="flex flex-wrap gap-1.5">
      {sorted.map((s) => (
        <div
          key={s.symbol}
          style={{
            flexGrow: s.weight,
            flexBasis: `${Math.max(s.weight * 7, 90)}px`,
            backgroundColor: heatmapBackground(s.changePercent),
          }}
          className="flex min-h-[80px] flex-col justify-between rounded-md border border-white/10 p-3"
        >
          <div>
            <div className="font-mono text-xs text-ink">{s.symbol}</div>
            <div className="text-xs text-muted">{s.name}</div>
          </div>
          <div className="font-mono text-sm text-white">
            {s.changePercent >= 0 ? "+" : ""}
            {s.changePercent.toFixed(2)}%
          </div>
        </div>
      ))}
    </div>
  );
}
