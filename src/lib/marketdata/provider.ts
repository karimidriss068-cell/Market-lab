import "server-only";
import type { AssetType } from "./assetTypes";
import type { Bar } from "./types";
import type { IntervalValue } from "./intervals";
import type { RangeValue } from "./ranges";

export interface Quote {
  symbol: string;
  name: string;
  assetType: AssetType;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  /** null (not 0) when the provider doesn't report a volume metric at all — e.g. aggregated crypto quotes. */
  volume: number | null;
}

/**
 * Everything the rest of the app is allowed to know about market data:
 * a symbol, an asset type, and these two calls. No caller outside
 * `src/lib/marketdata/` should import a concrete provider directly —
 * go through `getQuote`/`getHistorical` in `index.ts` instead, so
 * swapping what's behind a given asset type never touches call sites.
 */
export interface MarketDataProvider {
  getQuote(symbol: string, assetType: AssetType): Promise<Quote>;
  getHistorical(
    symbol: string,
    assetType: AssetType,
    interval: IntervalValue,
    range: RangeValue
  ): Promise<Bar[]>;
}
