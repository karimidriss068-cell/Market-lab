import { NextResponse } from "next/server";
import { getHistorical, MarketDataError, SymbolNotFoundError } from "@/lib/marketdata";
import { isValidSymbolShape, normalizeSymbol } from "@/lib/marketdata/symbols";
import { isValidAssetType } from "@/lib/marketdata/assetTypes";
import { DEFAULT_RANGE, isValidRange } from "@/lib/marketdata/ranges";
import { DEFAULT_INTERVAL, isValidInterval } from "@/lib/marketdata/intervals";

/**
 * GET /api/ohlcv?symbol=AAPL&assetType=stock&interval=1day&range=1Y
 *
 * Runs server-side so TWELVE_DATA_API_KEY never reaches the client.
 * `symbol` accepts any shape the provider might recognize; the provider
 * itself is the source of truth on whether it actually exists.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = normalizeSymbol(searchParams.get("symbol") ?? "");
  const assetType = searchParams.get("assetType") ?? "";
  const intervalParam = searchParams.get("interval") ?? DEFAULT_INTERVAL;
  const rangeParam = searchParams.get("range") ?? DEFAULT_RANGE;

  if (!isValidSymbolShape(symbol)) {
    return NextResponse.json(
      { error: "symbol must be 1-20 characters (letters, digits, '.', '-', '/')." },
      { status: 400 }
    );
  }
  if (!isValidAssetType(assetType)) {
    return NextResponse.json({ error: "assetType must be stock, etf, fund, or crypto." }, { status: 400 });
  }
  if (!isValidInterval(intervalParam)) {
    return NextResponse.json({ error: "interval must be one of the supported granularities." }, { status: 400 });
  }
  if (!isValidRange(rangeParam)) {
    return NextResponse.json({ error: "range must be one of the supported windows." }, { status: 400 });
  }

  try {
    const bars = await getHistorical(symbol, assetType, intervalParam, rangeParam);
    return NextResponse.json({ symbol, assetType, interval: intervalParam, range: rangeParam, bars });
  } catch (err) {
    if (err instanceof SymbolNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    const message =
      err instanceof MarketDataError ? err.message : "Failed to fetch market data.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
