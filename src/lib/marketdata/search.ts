import "server-only";
import type { AssetType } from "./assetTypes";
import { MarketDataError } from "./providers/twelveData";

const BASE_URL = "https://api.twelvedata.com";

export interface SearchResult {
  symbol: string;
  name: string;
  assetType: AssetType;
  exchange: string | null;
}

// Twelve Data's own instrument_type strings -> our 3-way equity split.
// Anything not listed here (Index, Bond, Warrant, ...) is dropped from
// results — not tradable/chartable the same way, would just be noise.
const INSTRUMENT_TYPE_MAP: Record<string, AssetType> = {
  "Common Stock": "stock",
  "Depositary Receipt": "stock",
  "REIT": "stock",
  "Preferred Stock": "stock",
  "ETF": "etf",
  "Mutual Fund": "fund",
};

function apiKey(): string {
  const key = process.env.TWELVE_DATA_API_KEY;
  if (!key) {
    throw new MarketDataError(
      "Missing TWELVE_DATA_API_KEY. Copy .env.local.example to .env.local and set it."
    );
  }
  return key;
}

async function searchEquities(query: string): Promise<SearchResult[]> {
  const url = new URL(`${BASE_URL}/symbol_search`);
  url.searchParams.set("symbol", query);
  url.searchParams.set("apikey", apiKey());

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return []; // search is best-effort — a hiccup here shouldn't break the whole box

  const json = await res.json();
  if (!Array.isArray(json.data)) return [];

  const results: SearchResult[] = [];
  for (const row of json.data) {
    const assetType = INSTRUMENT_TYPE_MAP[row.instrument_type];
    if (!assetType) continue;
    results.push({
      symbol: row.symbol,
      name: row.instrument_name,
      assetType,
      exchange: row.exchange ?? null,
    });
  }

  // US-listed results first (most relevant for a "type AAPL" search), then
  // everything else, each in the order Twelve Data already ranked them.
  results.sort((a, b) => {
    const aUS = a.exchange === "NASDAQ" || a.exchange === "NYSE" ? 0 : 1;
    const bUS = b.exchange === "NASDAQ" || b.exchange === "NYSE" ? 0 : 1;
    return aUS - bUS;
  });

  return results.slice(0, 8);
}

interface CryptoPair {
  symbol: string; // e.g. "BTC/USD"
  currency_base: string; // e.g. "Bitcoin"
  currency_quote: string; // e.g. "US Dollar"
}

let cryptoCatalogCache: { pairs: CryptoPair[]; fetchedAt: number } | null = null;
const CRYPTO_CATALOG_TTL_MS = 24 * 60 * 60 * 1000; // the pair list barely changes day to day

async function getCryptoCatalog(): Promise<CryptoPair[]> {
  if (cryptoCatalogCache && Date.now() - cryptoCatalogCache.fetchedAt < CRYPTO_CATALOG_TTL_MS) {
    return cryptoCatalogCache.pairs;
  }

  const url = new URL(`${BASE_URL}/cryptocurrencies`);
  url.searchParams.set("apikey", apiKey());
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return cryptoCatalogCache?.pairs ?? [];

  const json = await res.json();
  if (!Array.isArray(json.data)) return cryptoCatalogCache?.pairs ?? [];

  cryptoCatalogCache = { pairs: json.data, fetchedAt: Date.now() };
  return cryptoCatalogCache.pairs;
}

async function searchCrypto(query: string): Promise<SearchResult[]> {
  const pairs = await getCryptoCatalog();
  const q = query.toLowerCase();

  // Only match against USD pairs — one quote currency keeps results from
  // drowning in "BTC/EUR", "BTC/JPY", "BTC/GBP", ... duplicates.
  const usdPairs = pairs.filter((p) => p.symbol.endsWith("/USD"));

  const matches = usdPairs.filter((p) => {
    const base = p.symbol.split("/")[0].toLowerCase();
    return base.includes(q) || p.currency_base.toLowerCase().includes(q);
  });

  matches.sort((a, b) => {
    const aBase = a.symbol.split("/")[0].toLowerCase();
    const bBase = b.symbol.split("/")[0].toLowerCase();
    const aStarts = aBase.startsWith(q) ? 0 : 1;
    const bStarts = bBase.startsWith(q) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return aBase.length - bBase.length; // shorter symbol first (BTC before, say, some obscure 6-letter ticker)
  });

  return matches.slice(0, 5).map((p) => ({
    symbol: p.symbol,
    name: p.currency_base,
    assetType: "crypto" as const,
    exchange: null,
  }));
}

/** Unified autocomplete across stocks, ETFs, mutual funds, and crypto. */
export async function searchSymbols(query: string): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 1) return [];

  const [equities, crypto] = await Promise.all([
    searchEquities(trimmed).catch(() => []),
    searchCrypto(trimmed).catch(() => []),
  ]);

  return [...equities, ...crypto];
}
