export interface SectorHeatmapEntry {
  symbol: string;
  name: string;
  changePercent: number;
  /** Static approximate S&P 500 weight (%) — see constituents.ts for the caveat. */
  weight: number;
}

export interface BreadthResult {
  advancers: number;
  decliners: number;
  unchanged: number;
  aboveSma50: number;
  /** Number of stocks actually usable (had enough history for a 50-day SMA). */
  sampleSize: number;
}

export interface MarketOverviewData {
  sectors: SectorHeatmapEntry[];
  breadth: BreadthResult;
  fetchedAt: number;
}
