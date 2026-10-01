"use client";

import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  createSeriesMarkers,
  type CandlestickData,
  type HistogramData,
  type ISeriesApi,
  type LineData,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import type { Bar } from "@/lib/marketdata/types";
import { sma, ema, rsi, macd, type IndicatorSettings } from "@/lib/indicators";
import {
  detectSupportResistance,
  selectDisplayedSupportResistance,
  detectCrossovers,
  detectTrendlineBreaks,
  type PatternSettings,
  type DetectedPattern,
  type SupportResistancePattern,
} from "@/lib/patterns";
import { GAIN, LOSS, OVERLAY_PRIMARY, OVERLAY_SECONDARY, REFERENCE_LINE } from "./chart-colors";

const SR_CLICK_TOLERANCE_PCT = 0.006; // how close (as % of price) a click's Y-position must land to a level to count as a hit

const PRICE_PANE_HEIGHT = 400;
const SECONDARY_PANE_HEIGHT = 130;

function toLineData(points: { time: number; value: number }[]): LineData[] {
  return points.map((p) => ({ time: p.time as UTCTimestamp, value: p.value }));
}

export function CandlestickChart({
  bars,
  timeVisible,
  indicators,
  patterns,
  onPatternClick,
  onChartApi,
}: {
  bars: Bar[];
  /** Show time-of-day on the axis/crosshair — on for intraday intervals, off for daily+. */
  timeVisible: boolean;
  indicators: IndicatorSettings;
  patterns: PatternSettings;
  /** Fired when the user clicks a rendered pattern annotation (price line, marker, or trendline). */
  onPatternClick?: (pattern: DetectedPattern) => void;
  /** Hands the parent the live chart instance (e.g. for takeScreenshot()) — null on teardown. */
  onChartApi?: (chart: ReturnType<typeof createChart> | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Held in a ref so a new inline callback from the parent on every render
  // doesn't force the whole chart to tear down and rebuild — only bars/
  // timeVisible/indicators/patterns changing should do that.
  const onPatternClickRef = useRef(onPatternClick);
  useEffect(() => {
    onPatternClickRef.current = onPatternClick;
  }, [onPatternClick]);

  const onChartApiRef = useRef(onChartApi);
  useEffect(() => {
    onChartApiRef.current = onChartApi;
  }, [onChartApi]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const hasVolume = bars.some((bar) => bar.volume > 0);
    const secondaryPaneCount =
      (hasVolume ? 1 : 0) + (indicators.rsi ? 1 : 0) + (indicators.macd ? 1 : 0);

    const chart = createChart(container, {
      width: container.clientWidth,
      height: PRICE_PANE_HEIGHT + secondaryPaneCount * SECONDARY_PANE_HEIGHT,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#7C8AA0", // muted
        // The library's default pane divider is a bright #E0E3EB bar, which was the
        // one off-palette colour on the page. Match the grid/border treatment instead.
        panes: {
          separatorColor: "rgba(255, 255, 255, 0.15)",
          separatorHoverColor: "rgba(255, 255, 255, 0.3)",
        },
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.06)" },
        horzLines: { color: "rgba(255, 255, 255, 0.06)" },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.15)",
        timeVisible,
        secondsVisible: false,
      },
      rightPriceScale: { borderColor: "rgba(255, 255, 255, 0.15)" },
      crosshair: {
        vertLine: { color: "rgba(255, 255, 255, 0.35)", labelBackgroundColor: "#0F1A2E" },
        horzLine: { color: "rgba(255, 255, 255, 0.35)", labelBackgroundColor: "#0F1A2E" },
      },
    });

    onChartApiRef.current?.(chart);

    // --- Price pane (0): candles + moving-average overlays ---

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: GAIN,
      downColor: LOSS,
      borderVisible: false,
      wickUpColor: GAIN,
      wickDownColor: LOSS,
    });

    candleSeries.setData(
      bars.map(
        (bar): CandlestickData => ({
          time: bar.time as UTCTimestamp,
          open: bar.open,
          high: bar.high,
          low: bar.low,
          close: bar.close,
        })
      )
    );

    if (indicators.sma20) {
      const s = chart.addSeries(LineSeries, {
        color: OVERLAY_PRIMARY,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      s.setData(toLineData(sma(bars, 20)));
    }
    if (indicators.sma50) {
      const s = chart.addSeries(LineSeries, {
        color: OVERLAY_SECONDARY,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      s.setData(toLineData(sma(bars, 50)));
    }
    if (indicators.ema20) {
      const s = chart.addSeries(LineSeries, {
        color: OVERLAY_PRIMARY,
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      s.setData(toLineData(ema(bars, 20)));
    }

    // --- Pattern overlays, still on the price pane ---
    // Markers get an identifiable id, and trendlines are tracked by series
    // instance, so the click handler further down can resolve "what did
    // they click on" back to the full pattern object for the side panel.
    // S/R price lines deliberately do NOT rely on an id for this — see the
    // click handler's comment on why that hit-test proved unreliable.

    const srLevels: SupportResistancePattern[] = [];
    const markerToPattern = new Map<string, DetectedPattern>();
    const trendlineSeriesToPattern = new Map<ISeriesApi<"Line">, DetectedPattern>();

    if (patterns.supportResistance) {
      const { shown } = selectDisplayedSupportResistance(detectSupportResistance(bars));

      // Colored gain/loss (not the neutral white used for indicator
      // overlays) so a detected pattern reads as a signal, not decoration —
      // same visual language the candles and crossover markers already use.
      shown.forEach((level) => {
        srLevels.push(level);
        candleSeries.createPriceLine({
          price: level.priceLevel,
          color: level.type === "support" ? GAIN : LOSS,
          lineWidth: 2,
          lineStyle: LineStyle.LargeDashed,
          axisLabelVisible: true,
          title: level.type === "support" ? "S" : "R",
        });
      });
    }

    // Crossover and trendline-break markers share one call to the series
    // markers plugin — lightweight-charts v5 manages markers per-series
    // via createSeriesMarkers, not a built-in setMarkers on the series.
    const markers: SeriesMarker<Time>[] = [];

    if (patterns.crossovers) {
      detectCrossovers(bars).forEach((cross, i) => {
        const id = `cross-${i}`;
        markerToPattern.set(id, cross);
        markers.push({
          id,
          time: cross.startTime as UTCTimestamp,
          position: cross.type === "golden_cross" ? "belowBar" : "aboveBar",
          shape: cross.type === "golden_cross" ? "arrowUp" : "arrowDown",
          color: cross.type === "golden_cross" ? GAIN : LOSS,
          text: cross.type === "golden_cross" ? "Golden Cross" : "Death Cross",
        });
      });
    }

    if (patterns.trendlines) {
      detectTrendlineBreaks(bars).forEach((line, i) => {
        const isSupport = line.type === "trendline_break_support";
        // Bearish (support broken down through) reads as loss; bullish
        // (resistance broken up through) reads as gain — matches the
        // break markers below instead of the neutral indicator-overlay white.
        const trendSeries = chart.addSeries(LineSeries, {
          color: isSupport ? LOSS : GAIN,
          lineWidth: 2,
          lineStyle: LineStyle.LargeDashed,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
        });
        trendSeries.setData([
          { time: line.anchorStart.time as UTCTimestamp, value: line.anchorStart.price },
          { time: line.anchorEnd.time as UTCTimestamp, value: line.anchorEnd.price },
          { time: line.breakTime as UTCTimestamp, value: line.breakPrice },
        ]);
        trendlineSeriesToPattern.set(trendSeries, line);

        const id = `trendline-${i}`;
        markerToPattern.set(id, line);
        markers.push({
          id,
          time: line.breakTime as UTCTimestamp,
          position: isSupport ? "aboveBar" : "belowBar",
          shape: isSupport ? "arrowDown" : "arrowUp",
          color: isSupport ? LOSS : GAIN,
          text: isSupport ? "Support Break" : "Resistance Break",
        });
      });
    }

    if (markers.length > 0) {
      createSeriesMarkers(candleSeries, markers);
    }

    // --- Click handling: resolve a click back to a pattern, if any ---
    const handleClick: Parameters<typeof chart.subscribeClick>[0] = (param) => {
      const notify = onPatternClickRef.current;
      if (!notify) return;

      const info = param.hoveredInfo;
      if (info?.objectKind === "series-marker" && typeof info.objectId === "string") {
        const pattern = markerToPattern.get(info.objectId);
        if (pattern) return notify(pattern);
      }
      if (info?.series && trendlineSeriesToPattern.has(info.series as ISeriesApi<"Line">)) {
        const pattern = trendlineSeriesToPattern.get(info.series as ISeriesApi<"Line">);
        if (pattern) return notify(pattern);
      }

      // S/R resolution is deliberately NOT based on hoveredInfo's
      // "custom-price-line" objectId — verified live that when levels sit
      // close together, that hit-test can resolve a near-miss click to a
      // different, non-adjacent price line instead of the nearest one (or
      // report no match at all), which is worse than just computing the
      // actual nearest level ourselves from the click's real Y-position.
      if (!param.point || srLevels.length === 0) return;
      const clickedPrice = candleSeries.coordinateToPrice(param.point.y);
      if (clickedPrice === null) return;
      const closest = srLevels.reduce((best, level) => {
        const dist = Math.abs(clickedPrice - level.priceLevel);
        return dist < Math.abs(clickedPrice - best.priceLevel) ? level : best;
      });
      const pct = Math.abs(clickedPrice - closest.priceLevel) / closest.priceLevel;
      if (pct < SR_CLICK_TOLERANCE_PCT) notify(closest);
    };
    chart.subscribeClick(handleClick);

    // --- Secondary panes: volume, then RSI, then MACD (whichever are active) ---
    let nextPane = 1;

    if (hasVolume) {
      const volumePane = nextPane++;
      const volumeSeries = chart.addSeries(
        HistogramSeries,
        { color: "#7C8AA0", priceFormat: { type: "volume" } },
        volumePane
      );
      volumeSeries.setData(
        bars.map(
          (bar): HistogramData => ({
            time: bar.time as UTCTimestamp,
            value: bar.volume,
            color: bar.close >= bar.open ? `${GAIN}80` : `${LOSS}80`,
          })
        )
      );
      chart.panes()[volumePane]?.setHeight(SECONDARY_PANE_HEIGHT);
    }

    if (indicators.rsi) {
      const rsiPane = nextPane++;
      const rsiSeries = chart.addSeries(
        LineSeries,
        { color: OVERLAY_PRIMARY, lineWidth: 1, priceLineVisible: false, lastValueVisible: false },
        rsiPane
      );
      rsiSeries.setData(toLineData(rsi(bars, 14)));
      rsiSeries.createPriceLine({
        price: 70,
        color: REFERENCE_LINE,
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        axisLabelVisible: true,
        title: "70",
      });
      rsiSeries.createPriceLine({
        price: 30,
        color: REFERENCE_LINE,
        lineStyle: LineStyle.Dashed,
        lineWidth: 1,
        axisLabelVisible: true,
        title: "30",
      });
      chart.panes()[rsiPane]?.setHeight(SECONDARY_PANE_HEIGHT);
    }

    if (indicators.macd) {
      const macdPane = nextPane++;
      const { macdLine, signalLine, histogram } = macd(bars, 12, 26, 9);

      const histSeries = chart.addSeries(
        HistogramSeries,
        { priceFormat: { type: "volume" } },
        macdPane
      );
      histSeries.setData(
        histogram.map((p) => ({
          time: p.time as UTCTimestamp,
          value: p.value,
          color: p.value >= 0 ? `${GAIN}80` : `${LOSS}80`,
        }))
      );

      const macdSeries = chart.addSeries(
        LineSeries,
        { color: OVERLAY_PRIMARY, lineWidth: 1, priceLineVisible: false, lastValueVisible: false },
        macdPane
      );
      macdSeries.setData(toLineData(macdLine));

      const signalSeries = chart.addSeries(
        LineSeries,
        {
          color: OVERLAY_SECONDARY,
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          priceLineVisible: false,
          lastValueVisible: false,
        },
        macdPane
      );
      signalSeries.setData(toLineData(signalLine));

      chart.panes()[macdPane]?.setHeight(SECONDARY_PANE_HEIGHT);
    }

    chart.timeScale().fitContent();

    // A plain `window.resize` listener misses the case that matters most on
    // mobile: the container's own width settling AFTER the chart is created
    // (e.g. the page layout stacks the nav above the chart on narrow
    // screens, and that reflow finishes a tick after first paint — no
    // window-level resize event fires for that, just a container-width
    // change). Without this, the chart can get created at a stale/zero
    // width on a phone and stay that way, which looks exactly like "no
    // data loaded" even though the fetch succeeded. ResizeObserver watches
    // the container directly, so it catches that settle regardless of
    // whether the window itself ever resizes.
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
      chart.unsubscribeClick(handleClick);
      onChartApiRef.current?.(null);
      chart.remove();
    };
  }, [bars, timeVisible, indicators, patterns]);

  return <div ref={containerRef} className="w-full" />;
}
