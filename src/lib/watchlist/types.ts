import type { AssetType } from "@/lib/marketdata/assetTypes";

export interface WatchlistItem {
  symbol: string;
  assetType: AssetType;
  addedAt: number; // unix ms
}
