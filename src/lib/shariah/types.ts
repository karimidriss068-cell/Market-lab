export type BusinessActivity = "permissible" | "prohibited";

export interface ShariahProfile {
  symbol: string;
  companyName: string;
  businessActivity: BusinessActivity;
  /** Why the business itself passes/fails, independent of the ratios below. */
  businessActivityNote: string;
  /** Total debt as % of market cap. Approximate reference figure — see index.ts's disclaimer. */
  debtToMarketCapPct: number;
  /** Interest/non-permissible income as % of revenue. Approximate reference figure. */
  interestIncomePct: number;
}

export type ShariahStatus = "compliant" | "questionable" | "non_compliant";

export interface ShariahScreenResult {
  status: ShariahStatus;
  reasons: string[];
  profile: ShariahProfile;
}
