import "server-only";
import { sma } from "@/lib/indicators";
import type { Bar } from "@/lib/marketdata/types";
import { SECTOR_ETFS, BREADTH_SAMPLE } from "./constituents";
import type { SectorHeatmapEntry, BreadthResult, MarketOverviewData } from "./types";

const BASE_URL = "https://api.twelvedata.com";
const CACHE_TTL_MS = 20 * 60 * 1000; // market breadth doesn't need to be second-fresh; this also protects the daily credit quota

// Confirmed live (not assumed from docs): a single multi-symbol request
// still spends rate-limit budget per symbol, not per HTTP call — a batched
// 20-symbol quote request 429'd immediately even with a fresh per-minute
// window. So "batch requests to save calls" only gets you fewer HTTP
// round-trips, not fewer credits; staying under the free tier's 8
// requests/minute means capping symbols-per-request at 8 and pacing
// chunks a full minute apart.
const MAX_SYMBOLS_PER_REQUEST = 8;
const CHUNK_GAP_MS = 61_000;

export class MarketOverviewError extends Error {}

function apiKey(): string {
  const key = process.env.TWELVE_DATA_API_KEY;
  if (!key) throw new MarketOverviewError("Market data isn't configured on this server.");
  return key;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: URL, isRetry = false): Promise<unknown> {
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 429) {
    if (!isRetry) {
      // Twelve Data's own per-minute window doesn't necessarily line up with
      // when our pacing clock started counting, so a chunk can still land on
      // a boundary and get a 429 even though we waited a full minute. One
      // retry after another full window almost always clears it, instead of
      // failing the entire page on what's usually a timing fluke.
      await sleep(CHUNK_GAP_MS);
      return fetchJson(url, true);
    }
    throw new MarketOverviewError(
      "Twelve Data's rate limit was hit while loading market-wide data. This page pulls many symbols at once, so it's more exposed to free-tier limits than a single-stock chart — try again in a few minutes."
    );
  }
  if (!res.ok) throw new MarketOverviewError(`Twelve Data request failed with status ${res.status}.`);
  return res.json();
}

// Shared across sectors + breadth so both respect ONE global rate-limit
// clock, not two independent ones that could stack in the same window.
let lastRequestAt = 0;

async function paceAndFetch(url: URL): Promise<Record<string, unknown>> {
  const wait = lastRequestAt + CHUNK_GAP_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();

  const json = await fetchJson(url);
  return json as Record<string, unknown>;
}

/** Fetches `symbols` against `path`, chunked to stay under the per-minute limit, merging results. */
async function fetchChunked(
  path: string,
  symbols: string[],
  extraParams: Record<string, string>
): Promise<Record<string, unknown>> {
  const merged: Record<string, unknown> = {};

  for (let i = 0; i < symbols.length; i += MAX_SYMBOLS_PER_REQUEST) {
    const chunk = symbols.slice(i, i + MAX_SYMBOLS_PER_REQUEST);
    const url = new URL(`${BASE_URL}${path}`);
    url.searchParams.set("symbol", chunk.join(","));
    for (const [k, v] of Object.entries(extraParams)) url.searchParams.set(k, v);
    url.searchParams.set("apikey", apiKey());

    const json = await paceAndFetch(url);
    if (chunk.length === 1) {
      // A single-symbol request returns a flat (non-keyed) object.
      merged[chunk[0]] = json;
    } else {
      Object.assign(merged, json);
    }
  }

  return merged;
}

/** Pure and exported for testing — given the raw multi-symbol quote JSON, map to heatmap entries. */
export function mapSectorsFromJson(
  json: Record<string, { percent_change?: string }>
): SectorHeatmapEntry[] {
  return SECTOR_ETFS.map((etf) => {
    const quote = json[etf.symbol];
    const changePercent = quote?.percent_change !== undefined ? Number(quote.percent_change) : 0;
    return { symbol: etf.symbol, name: etf.name, changePercent, weight: etf.approxWeight };
  });
}

async function fetchSectorHeatmap(): Promise<SectorHeatmapEntry[]> {
  const json = await fetchChunked(
    "/quote",
    SECTOR_ETFS.map((s) => s.symbol),
    {}
  );
  return mapSectorsFromJson(json as Record<string, { percent_change?: string }>);
}

function parseBars(values: { datetime: string; close: string }[]): Bar[] {
  return values
    .map((v) => ({
      time: Math.floor(new Date(`${v.datetime}T00:00:00Z`).getTime() / 1000),
      open: 0,
      high: 0,
      low: 0,
      close: Number(v.close),
      volume: 0,
    }))
    .sort((a, b) => a.time - b.time);
}

/** Pure and exported for testing — given the raw multi-symbol time_series JSON, compute breadth. */
export function computeBreadthFromJson(
  json: Record<string, { status?: string; values?: { datetime: string; close: string }[] }>,
  symbols: string[]
): BreadthResult {
  let advancers = 0;
  let decliners = 0;
  let unchanged = 0;
  let aboveSma50 = 0;
  let sampleSize = 0;

  for (const symbol of symbols) {
    const entry = json[symbol];
    if (!entry || entry.status === "error" || !Array.isArray(entry.values) || entry.values.length < 2) {
      continue; // skip symbols the API couldn't resolve rather than fail the whole page
    }

    const bars = parseBars(entry.values);
    const latest = bars[bars.length - 1];
    const prior = bars[bars.length - 2];

    if (latest.close > prior.close) advancers++;
    else if (latest.close < prior.close) decliners++;
    else unchanged++;

    if (bars.length >= 51) {
      const sma50 = sma(bars, 50);
      const latestSma = sma50[sma50.length - 1]?.value;
      if (latestSma !== undefined && latest.close > latestSma) aboveSma50++;
    }

    sampleSize++;
  }

  return { advancers, decliners, unchanged, aboveSma50, sampleSize };
}

async function fetchBreadth(): Promise<BreadthResult> {
  const json = await fetchChunked("/time_series", BREADTH_SAMPLE, {
    interval: "1day",
    outputsize: "51", // 50 for the SMA window + 1 current bar
  });
  return computeBreadthFromJson(
    json as Record<string, { status?: string; values?: { datetime: string; close: string }[] }>,
    BREADTH_SAMPLE
  );
}

let cache: { data: MarketOverviewData; fetchedAt: number } | null = null;
let inFlight: Promise<MarketOverviewData> | null = null;

async function computeMarketOverview(): Promise<MarketOverviewData> {
  // Sequential, not Promise.all — both share the same rate-limit clock via
  // paceAndFetch, so running them concurrently would just make each one's
  // chunks compete for the same per-minute budget unpredictably.
  const sectors = await fetchSectorHeatmap();
  const breadth = await fetchBreadth();
  return { sectors, breadth, fetchedAt: Date.now() };
}

function refreshInBackground() {
  if (inFlight) return; // a refresh is already running — don't start a second one
  inFlight = computeMarketOverview()
    .then((data) => {
      cache = { data, fetchedAt: Date.now() };
      return data;
    })
    .finally(() => {
      inFlight = null;
    });
  // Nobody necessarily awaits this promise (see the stale-cache branch
  // below), so give it a no-op rejection handler — otherwise a failed
  // background refresh would surface as an unhandled rejection and could
  // crash the server process instead of just leaving the stale cache in place.
  inFlight.catch(() => {});
}

/**
 * Cached + de-duplicated, with stale-while-revalidate: on Vercel's
 * serverless infra, this module's in-memory `cache` is NOT shared across
 * function instances, so treating "no fresh cache" as "block this visitor
 * for the full ~3 minute paced fetch" meant most real visitors hit that
 * wait, not just the first one after a deploy. Instead: if we have ANY
 * cached data — even stale — serve it immediately and kick off a refresh
 * in the background for the next request. Only a genuinely cold instance
 * with no cached data at all pays the full wait, and only once.
 */
export async function getMarketOverview(): Promise<MarketOverviewData> {
  if (cache) {
    if (Date.now() - cache.fetchedAt >= CACHE_TTL_MS) {
      refreshInBackground();
    }
    return cache.data;
  }

  if (!inFlight) {
    inFlight = computeMarketOverview().finally(() => {
      inFlight = null;
    });
  }
  const data = await inFlight;
  cache = { data, fetchedAt: Date.now() };
  return data;
}

export interface SimpleQuote {
  symbol: string;
  price: number;
  changePercent: number;
}

/**
 * Live quotes for an arbitrary list of symbols (e.g. a user's watchlist) —
 * shares this module's `paceAndFetch`/`fetchChunked` machinery with the
 * sector/breadth fetches above, so it's on the SAME global rate-limit
 * clock rather than a second independent one. Symbols the provider
 * couldn't resolve are silently omitted rather than failing the batch —
 * same tradeoff `computeBreadthFromJson` makes.
 */
export async function fetchQuotesForSymbols(symbols: string[]): Promise<SimpleQuote[]> {
  if (symbols.length === 0) return [];
  const json = await fetchChunked("/quote", symbols, {});

  return symbols
    .map((symbol) => {
      const entry = json[symbol] as { close?: string; percent_change?: string; status?: string } | undefined;
      if (!entry || entry.status === "error" || entry.close === undefined) return null;
      return {
        symbol,
        price: Number(entry.close),
        changePercent: entry.percent_change !== undefined ? Number(entry.percent_change) : 0,
      };
    })
    .filter((q): q is SimpleQuote => q !== null);
}
