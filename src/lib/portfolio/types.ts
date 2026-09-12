import type { AssetType } from "@/lib/marketdata/assetTypes";

export interface Position {
  id: string; // crypto.randomUUID() — lets the same symbol be opened more than once over time
  symbol: string;
  assetType: AssetType;
  shares: number;
  entryPrice: number;
  entryDate: string; // ISO yyyy-mm-dd
  /** Why this position was opened — the whole point of the journal half of this feature. */
  reasoning: string;
  /** Set when closed; an open position has both null. */
  exitPrice: number | null;
  exitDate: string | null;
}
