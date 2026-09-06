import { NextResponse } from "next/server";
import { getQuote, MarketDataError, SymbolNotFoundError } from "@/lib/marketdata";
import { isValidSymbolShape, normalizeSymbol } from "@/lib/marketdata/symbols";
import { isValidAssetType } from "@/lib/marketdata/assetTypes";

/**
 * GET /api/quote?symbol=AAPL&assetType=stock
 *
 * Runs server-side so TWELVE_DATA_API_KEY never reaches the client.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = normalizeSymbol(searchParams.get("symbol") ?? "");
  const assetType = searchParams.get("assetType") ?? "";

  if (!isValidSymbolShape(symbol)) {
    return NextResponse.json(
      { error: "symbol must be 1-20 characters (letters, digits, '.', '-', '/')." },
      { status: 400 }
    );
  }
  if (!isValidAssetType(assetType)) {
    return NextResponse.json({ error: "assetType must be stock, etf, fund, or crypto." }, { status: 400 });
  }

  try {
    const quote = await getQuote(symbol, assetType);
    return NextResponse.json(quote);
  } catch (err) {
    if (err instanceof SymbolNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    const message = err instanceof MarketDataError ? err.message : "Failed to fetch quote.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
