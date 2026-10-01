export { runBacktest, type BacktestOptions } from "./engine";
export { STRATEGIES, getStrategy, defaultParams } from "./strategies";
export type {
  Strategy,
  StrategyParam,
  Signal,
  Trade,
  EquityPoint,
  BacktestResult,
} from "./types";
