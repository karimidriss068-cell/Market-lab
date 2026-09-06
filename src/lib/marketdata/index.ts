import "server-only";
import type { AssetType } from "./assetTypes";
import type { Bar } from "./types";
import type { IntervalValue } from "./intervals";
import type { RangeValue } from "./ranges";
import type { MarketDataProvider, Quote } from "./provider";
import { twelveDataProvider } from "./providers/twelveData";

export { MarketDataError, SymbolNotFoundError } from "./providers/twelveData";
export type { Quote } from "./provider";

/**
 * Every asset type is routed through Twelve Data today (it happens to
 * cover stocks/ETFs/funds/crypto all itself), but each asset type gets
 * its own binding here rather than one shared default. If crypto data
 * ever needs to move to a dedicated provider, this is the only line
 * that changes — every route/component below only ever calls
 * `getQuote`/`getHistorical`, never a concrete provider.
 */
const PROVIDERS: Record<AssetType, MarketDataProvider> = {
  stock: twelveDataProvider,
  etf: twelveDataProvider,
  fund: twelveDataProvider,
  crypto: twelveDataProvider,
};

export function getQuote(symbol: string, assetType: AssetType): Promise<Quote> {
  return PROVIDERS[assetType].getQuote(symbol, assetType);
}

export function getHistorical(
  symbol: string,
  assetType: AssetType,
  interval: IntervalValue,
  range: RangeValue
): Promise<Bar[]> {
  return PROVIDERS[assetType].getHistorical(symbol, assetType, interval, range);
}
