import { NextResponse } from "next/server";

/**
 * GET /api/settings/status
 *
 * Reports only whether each secret/config value is present and looks real
 * (not still the .env.local.example placeholder) — never the value itself.
 * The Settings page uses this to show configuration status without any
 * secret ever reaching the client.
 */
export async function GET() {
  const twelveDataKey = process.env.TWELVE_DATA_API_KEY ?? "";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  return NextResponse.json({
    twelveData: {
      configured: twelveDataKey.length > 0 && twelveDataKey !== "your-twelve-data-key",
    },
    supabase: {
      configured:
        supabaseUrl.length > 0 &&
        !supabaseUrl.includes("your-project-ref") &&
        supabaseAnonKey.length > 0 &&
        supabaseAnonKey !== "your-anon-public-key",
    },
  });
}
