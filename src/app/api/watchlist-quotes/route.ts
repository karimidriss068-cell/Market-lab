import { NextResponse } from "next/server";
import { fetchQuotesForSymbols } from "@/lib/marketOverview";
import { isValidSymbolShape, normalizeSymbol } from "@/lib/marketdata/symbols";

const MAX_SYMBOLS = 30; // generous headroom over any realistic watchlist size

/**
 * POST /api/watchlist-quotes  { symbols: string[] }
 *
 * Batch quotes for an arbitrary symbol list (watchlist, portfolio), routed
 * through the SAME paced/chunked fetcher the Market Overview page uses —
 * see fetchQuotesForSymbols's comment for why this isn't a second,
 * independent call path.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const symbols = (body as { symbols?: unknown }).symbols;
  if (!Array.isArray(symbols) || symbols.some((s) => typeof s !== "string")) {
    return NextResponse.json({ error: "Body must be { symbols: string[] }." }, { status: 400 });
  }
  if (symbols.length === 0) return NextResponse.json({ quotes: [] });
  if (symbols.length > MAX_SYMBOLS) {
    return NextResponse.json({ error: `Too many symbols (max ${MAX_SYMBOLS}).` }, { status: 400 });
  }

  const normalized = (symbols as string[]).map(normalizeSymbol);
  if (!normalized.every(isValidSymbolShape)) {
    return NextResponse.json({ error: "One or more symbols have an invalid shape." }, { status: 400 });
  }

  try {
    const quotes = await fetchQuotesForSymbols(normalized);
    return NextResponse.json({ quotes });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch quotes.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
