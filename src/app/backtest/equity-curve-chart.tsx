"use client";

import { useEffect, useRef } from "react";
import {
  ColorType,
  LineSeries,
  createChart,
  type UTCTimestamp,
} from "lightweight-charts";
import type { EquityPoint } from "@/lib/backtest";
import { GAIN } from "@/components/dashboard/chart-colors";

/**
 * Two lines on one pane: the strategy's account value and buy-and-hold,
 * both starting from the same initial capital so the gap between them is
 * the whole story. Mirrors the dashboard candlestick chart's setup
 * (transparent background, muted text, v5 addSeries API).
 */
export function EquityCurveChart({ curve }: { curve: EquityPoint[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || curve.length === 0) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 320,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#7C8AA0",
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.06)" },
        horzLines: { color: "rgba(255, 255, 255, 0.06)" },
      },
      timeScale: { borderColor: "rgba(255, 255, 255, 0.15)", timeVisible: false },
      rightPriceScale: { borderColor: "rgba(255, 255, 255, 0.15)" },
      crosshair: {
        vertLine: { color: "rgba(255, 255, 255, 0.35)", labelBackgroundColor: "#0F1A2E" },
        horzLine: { color: "rgba(255, 255, 255, 0.35)", labelBackgroundColor: "#0F1A2E" },
      },
    });

    const buyHoldSeries = chart.addSeries(LineSeries, {
      color: "rgba(255, 255, 255, 0.4)",
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: true,
    });
    buyHoldSeries.setData(
      curve.map((p) => ({ time: p.time as UTCTimestamp, value: p.buyHold }))
    );

    const strategySeries = chart.addSeries(LineSeries, {
      color: GAIN,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
    });
    strategySeries.setData(
      curve.map((p) => ({ time: p.time as UTCTimestamp, value: p.strategy }))
    );

    chart.timeScale().fitContent();

    // See the same fix in CandlestickChart: a window-level resize listener
    // misses the container's own width settling after creation (common on
    // mobile, where the layout stacks and reflows a tick after first
    // paint), which left this chart stuck at a stale/zero width. A
    // ResizeObserver on the container itself catches that regardless of
    // whether the window ever resizes.
    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [curve]);

  return (
    <div>
      <div ref={containerRef} className="w-full" />
      <div className="mt-2 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4" style={{ background: GAIN }} /> Strategy
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-white/40" /> Buy &amp; hold
        </span>
      </div>
    </div>
  );
}
