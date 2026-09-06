export const ASSET_TYPES = ["stock", "etf", "fund", "crypto"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export function isValidAssetType(value: string): value is AssetType {
  return (ASSET_TYPES as readonly string[]).includes(value);
}

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  stock: "STOCK",
  etf: "ETF",
  fund: "FUND",
  crypto: "CRYPTO",
};
