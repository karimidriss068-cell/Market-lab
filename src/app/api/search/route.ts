import { NextResponse } from "next/server";
import { searchSymbols } from "@/lib/marketdata/search";

/**
 * GET /api/search?q=apple
 *
 * Unified autocomplete across stocks, ETFs, mutual funds, and crypto.
 * Runs server-side so TWELVE_DATA_API_KEY never reaches the client.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  if (q.trim().length === 0) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchSymbols(q);
    return NextResponse.json({ results });
  } catch {
    // Search is a convenience feature — fail soft with an empty list
    // rather than surfacing a hard error for what's just an autocomplete.
    return NextResponse.json({ results: [] });
  }
}
