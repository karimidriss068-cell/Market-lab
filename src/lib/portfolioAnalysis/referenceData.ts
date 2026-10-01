import { SECTOR_ETFS } from "../marketOverview/constituents";
import type { AssetClass } from "./types";

/**
 * Static, hand-curated classification for well-known symbols — NOT live
 * fundamentals. Twelve Data's free tier has no company-profile endpoint, so
 * sector/asset class can't be looked up for an arbitrary ticker; anything not
 * listed here shows up as "Unclassified" and the UI says how much of the
 * portfolio that is, instead of guessing. Same approach (and same honesty
 * about it) as src/lib/shariah/referenceData.ts.
 */

export const EQUITY_SECTORS = SECTOR_ETFS.map((s) => s.name);
export type EquitySector = (typeof EQUITY_SECTORS)[number];

export const UNCLASSIFIED = "Unclassified";
export const DIVERSIFIED = "Diversified (not broken out)";

export interface InstrumentRef {
  assetClass: AssetClass;
  /** An equity sector, a non-equity label ("Fixed income"…), or DIVERSIFIED. */
  sector: string;
  /**
   * For broad US-equity funds: treat the holding as spread across sectors using
   * the approximate S&P 500 sector weights below, rather than as one lump.
   * An approximation — the fund's real sector mix drifts and differs a little
   * from the S&P 500's (e.g. VTI includes small/mid caps).
   */
  lookThroughSP500?: boolean;
}

const equity = (sector: string): InstrumentRef => ({ assetClass: "Equities", sector });
const broadSP500: InstrumentRef = { assetClass: "Equities", sector: DIVERSIFIED, lookThroughSP500: true };
const broadOther: InstrumentRef = { assetClass: "Equities", sector: DIVERSIFIED };
const bond: InstrumentRef = { assetClass: "Fixed income", sector: "Fixed income" };
const commodity: InstrumentRef = { assetClass: "Commodities", sector: "Commodities" };

export const INSTRUMENT_REFERENCE: Record<string, InstrumentRef> = {
  // Technology
  AAPL: equity("Technology"), MSFT: equity("Technology"), NVDA: equity("Technology"),
  AVGO: equity("Technology"), AMD: equity("Technology"), ORCL: equity("Technology"),
  CRM: equity("Technology"), INTC: equity("Technology"), ADBE: equity("Technology"),
  CSCO: equity("Technology"),
  // Communication Services
  GOOGL: equity("Communication Services"), GOOG: equity("Communication Services"),
  META: equity("Communication Services"), NFLX: equity("Communication Services"),
  DIS: equity("Communication Services"), T: equity("Communication Services"),
  VZ: equity("Communication Services"),
  // Consumer Discretionary
  AMZN: equity("Consumer Discretionary"), TSLA: equity("Consumer Discretionary"),
  HD: equity("Consumer Discretionary"), MCD: equity("Consumer Discretionary"),
  NKE: equity("Consumer Discretionary"), LVS: equity("Consumer Discretionary"),
  // Consumer Staples
  WMT: equity("Consumer Staples"), PG: equity("Consumer Staples"), KO: equity("Consumer Staples"),
  PEP: equity("Consumer Staples"), COST: equity("Consumer Staples"), STZ: equity("Consumer Staples"),
  // Financials
  JPM: equity("Financials"), BAC: equity("Financials"), GS: equity("Financials"),
  V: equity("Financials"), MA: equity("Financials"), "BRK.B": equity("Financials"),
  WFC: equity("Financials"), MS: equity("Financials"), C: equity("Financials"),
  // Health Care
  UNH: equity("Health Care"), LLY: equity("Health Care"), JNJ: equity("Health Care"),
  PFE: equity("Health Care"), MRK: equity("Health Care"), ABBV: equity("Health Care"),
  // Energy / Industrials / Utilities / Real Estate / Materials
  XOM: equity("Energy"), CVX: equity("Energy"),
  BA: equity("Industrials"), CAT: equity("Industrials"), GE: equity("Industrials"),
  UPS: equity("Industrials"),
  NEE: equity("Utilities"), PLD: equity("Real Estate"), LIN: equity("Materials"),

  // Sector ETFs (SPDR) — one sector each
  XLK: equity("Technology"), XLF: equity("Financials"), XLY: equity("Consumer Discretionary"),
  XLV: equity("Health Care"), XLC: equity("Communication Services"), XLI: equity("Industrials"),
  XLP: equity("Consumer Staples"), XLE: equity("Energy"), XLU: equity("Utilities"),
  XLRE: equity("Real Estate"), XLB: equity("Materials"),

  // Broad US equity funds — looked through using S&P 500 sector weights
  SPY: broadSP500, VOO: broadSP500, IVV: broadSP500, VTI: broadSP500,
  // Other broad equity funds — real, but their sector mix isn't S&P-like, so not broken out
  QQQ: broadOther, IWM: broadOther, DIA: broadOther, VT: broadOther, VXUS: broadOther, VEA: broadOther,

  // Bond funds
  AGG: bond, BND: bond, TLT: bond, IEF: bond, SHY: bond, LQD: bond, HYG: bond, TIP: bond,
  BNDX: bond, MUB: bond,
  // Commodity funds
  GLD: commodity, IAU: commodity, SLV: commodity, USO: commodity,
};

/** Approximate S&P 500 sector weights (%), reused from the Market Overview heatmap's static snapshot. */
export const SP500_SECTOR_WEIGHTS: Record<string, number> = Object.fromEntries(
  SECTOR_ETFS.map((s) => [s.name, s.approxWeight])
);
