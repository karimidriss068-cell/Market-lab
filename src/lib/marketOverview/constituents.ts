/**
 * Real, honest limitation baked into this module: a free-tier data feed
 * can't afford to pull all 500 S&P 500 constituents on every page load —
 * even batched into one request, that's 500 symbols' worth of credits
 * against a daily cap. Both lists below are deliberately-disclosed
 * approximations, not the real thing:
 *
 * - SECTOR_ETFS uses the 11 SPDR sector ETFs as performance proxies for
 *   their GICS sectors — this is standard industry practice (Finviz,
 *   TradingView, and most sector heatmaps you've seen do the same thing),
 *   not a shortcut unique to this app. `approxWeight` is a rough, static
 *   S&P 500 sector-weight snapshot used only for heatmap tile sizing —
 *   real weights drift over time and this isn't live-updated.
 *
 * - BREADTH_SAMPLE is 20 large, well-known constituents spanning most
 *   sectors, used as a stand-in for "the S&P 500" in the breadth
 *   calculations. It skews toward mega-caps (by necessity — a small
 *   sample has to lean on names likely to move the needle), which the
 *   Market Overview page states plainly rather than implying this is a
 *   true 500-stock count.
 */

export interface SectorEtf {
  symbol: string;
  name: string;
  /** Rough, static S&P 500 sector weight (%) — for heatmap tile sizing only, not live. */
  approxWeight: number;
}

export const SECTOR_ETFS: SectorEtf[] = [
  { symbol: "XLK", name: "Technology", approxWeight: 32 },
  { symbol: "XLF", name: "Financials", approxWeight: 13 },
  { symbol: "XLY", name: "Consumer Discretionary", approxWeight: 11 },
  { symbol: "XLV", name: "Health Care", approxWeight: 10 },
  { symbol: "XLC", name: "Communication Services", approxWeight: 9 },
  { symbol: "XLI", name: "Industrials", approxWeight: 8 },
  { symbol: "XLP", name: "Consumer Staples", approxWeight: 6 },
  { symbol: "XLE", name: "Energy", approxWeight: 3 },
  { symbol: "XLU", name: "Utilities", approxWeight: 2.5 },
  { symbol: "XLRE", name: "Real Estate", approxWeight: 2 },
  { symbol: "XLB", name: "Materials", approxWeight: 2 },
];

// Trimmed to 16 (from 20) so this fits in exactly 2 request chunks instead
// of 3 at the free tier's 8-symbols-per-request cap — one fewer ~61s paced
// wait on a cold cache. Dropped names were sector-redundant with another
// name already in the sample (MA with V, WMT/HD with COST/AMZN, AVGO with
// NVDA) rather than removed at random, so sector spread is basically
// unchanged.
export const BREADTH_SAMPLE: string[] = [
  "AAPL",
  "MSFT",
  "NVDA",
  "GOOGL",
  "AMZN",
  "META",
  "BRK.B",
  "TSLA",
  "JPM",
  "V",
  "UNH",
  "LLY",
  "XOM",
  "JNJ",
  "PG",
  "COST",
];
