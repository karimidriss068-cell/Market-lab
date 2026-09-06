import "server-only";
import type { Bar } from "../types";
import type { AssetType } from "../assetTypes";
import type { MarketDataProvider, Quote } from "../provider";
import { daysForRange, type RangeValue } from "../ranges";
import type { IntervalValue } from "../intervals";

const BASE_URL = "https://api.twelvedata.com";
const MAX_OUTPUT_SIZE = 5000; // Twelve Data's hard per-request cap.

export class MarketDataError extends Error {}
export class SymbolNotFoundError extends MarketDataError {}

function apiKey(): string {
  const key = process.env.TWELVE_DATA_API_KEY;
  if (!key) {
    throw new MarketDataError(
      "Missing TWELVE_DATA_API_KEY. Copy .env.local.example to .env.local and set it."
    );
  }
  return key;
}

async function twelveDataFetch(path: string, params: Record<string, string>, revalidate: number) {
  const url = new URL(`${BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("apikey", apiKey());

  const res = await fetch(url, { next: { revalidate } });

  if (res.status === 404) throw new SymbolNotFoundError(`"${params.symbol}" isn't a symbol Twelve Data recognizes.`);
  if (res.status === 401 || res.status === 403) {
    throw new MarketDataError(
      "Twelve Data rejected the API key (401/403). Check TWELVE_DATA_API_KEY in .env.local."
    );
  }
  if (res.status === 429) {
    throw new MarketDataError(
      "Twelve Data's free-tier rate limit (8 requests/minute) was hit. Wait a minute and try again."
    );
  }
  if (!res.ok) throw new MarketDataError(`Twelve Data request failed with status ${res.status}.`);

  const json = await res.json();
  if (json.status === "error") throw new MarketDataError(json.message);
  return json;
}

function parseToUnixSeconds(datetime: string): number {
  const iso = datetime.includes(" ") ? `${datetime.replace(" ", "T")}Z` : `${datetime}T00:00:00Z`;
  return Math.floor(new Date(iso).getTime() / 1000);
}

async function getHistorical(
  symbol: string,
  _assetType: AssetType,
  interval: IntervalValue,
  range: RangeValue
): Promise<Bar[]> {
  const params: Record<string, string> = {
    symbol,
    interval,
    outputsize: String(MAX_OUTPUT_SIZE),
    timezone: "UTC",
    // DESC + a start_date means "the most recent bars in this window, and
    // if it's wider than 5000 bars, truncate from the OLD end" — verified
    // live; ASC would silently hand back a stale slice instead. See the
    // project memory notes for the full story on this one.
    order: "DESC",
  };

  const days = daysForRange(range);
  if (days !== null) {
    const startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() - days);
    params.start_date = startDate.toISOString().slice(0, 10);
  }

  const json = await twelveDataFetch("/time_series", params, 60);

  if (!Array.isArray(json.values)) {
    throw new MarketDataError("Unexpected response shape from Twelve Data.");
  }

  return json.values
    .map(
      (v: Record<string, string>): Bar => ({
        time: parseToUnixSeconds(v.datetime),
        open: Number(v.open),
        high: Number(v.high),
        low: Number(v.low),
        close: Number(v.close),
        // Crypto's aggregated feed reports no volume at all on this plan —
        // 0 here (not premium-gated, genuinely absent from the payload).
        volume: v.volume !== undefined ? Number(v.volume) : 0,
      })
    )
    .sort((a: Bar, b: Bar) => a.time - b.time);
}

async function getQuote(symbol: string, assetType: AssetType): Promise<Quote> {
  const json = await twelveDataFetch("/quote", { symbol }, 30);

  return {
    symbol: json.symbol ?? symbol,
    name: json.name ?? symbol,
    assetType,
    currency: json.currency ?? "USD",
    price: Number(json.close),
    previousClose: Number(json.previous_close),
    change: Number(json.change),
    changePercent: Number(json.percent_change),
    volume: json.volume !== undefined ? Number(json.volume) : null,
  };
}

export const twelveDataProvider: MarketDataProvider = { getQuote, getHistorical };
