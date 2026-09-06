/** A single computed indicator value at a point in time — same `time` convention as `Bar` (unix seconds, UTC). */
export interface IndicatorPoint {
  time: number;
  value: number;
}

export interface MacdResult {
  macdLine: IndicatorPoint[];
  signalLine: IndicatorPoint[];
  histogram: IndicatorPoint[];
}

export interface IndicatorSettings {
  sma20: boolean;
  sma50: boolean;
  ema20: boolean;
  rsi: boolean;
  macd: boolean;
}

export const DEFAULT_INDICATOR_SETTINGS: IndicatorSettings = {
  sma20: false,
  sma50: false,
  ema20: false,
  rsi: false,
  macd: false,
};
