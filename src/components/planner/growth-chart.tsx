"use client";

import { useState } from "react";
import type { ProjectionPoint } from "@/lib/planner";

const W = 800;
const H = 320;
const PAD = { top: 16, right: 16, bottom: 32, left: 64 };

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdShort = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}k` : `$${Math.round(n)}`;

/** Round the axis max up to a "nice" number so gridline labels read cleanly. */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * exp;
}

export function GrowthChart({
  base,
  low,
  high,
}: {
  base: ProjectionPoint[];
  low: ProjectionPoint[];
  high: ProjectionPoint[];
}) {
  const last = base.length - 1;
  const [hover, setHover] = useState<number | null>(null);
  const idx = hover ?? last;

  const years = last / 12;
  const yMax = niceMax(Math.max(high[last].balance, base[last].balance, base[last].contributed));
  const x = (m: number) => PAD.left + (m / last) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - Math.max(v, 0) / yMax) * (H - PAD.top - PAD.bottom);
  const path = (pts: ProjectionPoint[], key: "balance" | "contributed") =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.month).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const step = years <= 10 ? 1 : years <= 20 ? 2 : years <= 40 ? 5 : 10;
  const xTicks: number[] = [];
  for (let yr = 0; yr <= years; yr += step) xTicks.push(yr);

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const m = Math.round(((px - PAD.left) / (W - PAD.left - PAD.right)) * last);
    setHover(Math.min(Math.max(m, 0), last));
  }

  const p = base[idx];
  const label = idx % 12 === 0 ? `Year ${idx / 12}` : `Year ${Math.floor(idx / 12)}, month ${idx % 12}`;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm" data-testid="chart-readout">
        <span className="font-mono text-xs uppercase tracking-wide text-muted">{label}</span>
        <span className="text-ink">
          Balance <span className="font-mono">{usd(p.balance)}</span>
        </span>
        <span className="text-muted">
          Contributed <span className="font-mono">{usd(p.contributed)}</span>
        </span>
        <span className="text-muted">
          Growth <span className="font-mono">{usd(p.balance - p.contributed)}</span>
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 w-full touch-none"
        role="img"
        aria-label={`Projected balance grows from ${usd(base[0].balance)} to ${usd(base[last].balance)} over ${years} years; ${usd(base[last].contributed)} of that is money you put in.`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        data-testid="growth-chart"
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-muted font-mono" fontSize="11">
              {usdShort(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t * 12)} y={H - 10} textAnchor="middle" className="fill-muted font-mono" fontSize="11">
            {t === 0 ? "Now" : `${t}y`}
          </text>
        ))}

        <path d={path(low, "balance")} fill="none" stroke="rgba(199,208,224,0.35)" strokeWidth="1.5" strokeDasharray="5 4" />
        <path d={path(high, "balance")} fill="none" stroke="rgba(199,208,224,0.35)" strokeWidth="1.5" strokeDasharray="5 4" />
        <path d={path(base, "contributed")} fill="none" stroke="#7C8AA0" strokeWidth="2" />
        <path d={path(base, "balance")} fill="none" stroke="#FFFFFF" strokeWidth="2.5" />

        <line x1={x(idx)} x2={x(idx)} y1={PAD.top} y2={H - PAD.bottom} stroke="rgba(255,255,255,0.3)" />
        <circle cx={x(idx)} cy={y(p.balance)} r="4" fill="#FFFFFF" />
        <circle cx={x(idx)} cy={y(p.contributed)} r="3.5" fill="#7C8AA0" />
      </svg>

      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <li><span className="mr-1.5 inline-block h-0.5 w-5 bg-white align-middle" />Projected balance</li>
        <li><span className="mr-1.5 inline-block h-0.5 w-5 bg-muted align-middle" />Money you put in</li>
        <li>
          <span className="mr-1.5 inline-block w-5 border-t border-dashed border-ink/40 align-middle" />
          Same plan at a return 2 points lower / higher
        </li>
      </ul>
    </div>
  );
}
