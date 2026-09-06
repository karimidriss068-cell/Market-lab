import { ASSET_TYPE_LABELS, type AssetType } from "@/lib/marketdata/assetTypes";

/**
 * Deliberately monochrome — the design system is black/white/navy only,
 * so asset types are distinguished by label text, not by color-coding.
 */
export function AssetTypeTag({ assetType }: { assetType: AssetType }) {
  return (
    <span className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-muted">
      {ASSET_TYPE_LABELS[assetType]}
    </span>
  );
}
