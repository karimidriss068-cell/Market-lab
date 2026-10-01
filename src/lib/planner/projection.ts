/**
 * Compound-growth projection, month by month.
 *
 * Conventions (all stated in the UI too):
 *  - The annual return is an *effective* annual rate: the monthly rate is
 *    (1 + r)^(1/12) − 1, so with no contributions the balance after exactly
 *    one year is start × (1 + r).
 *  - Contributions are made at the END of each month, after that month's growth.
 *  - Nominal dollars — not adjusted for inflation or taxes.
 *  - One constant return every month. Real markets don't do that; this is
 *    arithmetic about an assumption, not a forecast.
 */

export interface ProjectionInput {
  startingAmount: number;
  monthlyContribution: number;
  /** Effective annual return as a fraction (0.07 = 7%). */
  annualReturn: number;
  years: number;
}

export interface ProjectionPoint {
  month: number; // 0..years*12
  balance: number;
  contributed: number; // starting amount + all contributions so far
}

export interface ProjectionResult {
  points: ProjectionPoint[];
  endingBalance: number;
  totalContributed: number;
  /** endingBalance − totalContributed: what the assumed return added. */
  growth: number;
}

export function monthlyRate(annualReturn: number): number {
  return Math.pow(1 + annualReturn, 1 / 12) - 1;
}

export function project(input: ProjectionInput): ProjectionResult {
  const { startingAmount, monthlyContribution, annualReturn, years } = input;
  const months = Math.round(years * 12);
  const i = monthlyRate(annualReturn);

  const points: ProjectionPoint[] = [{ month: 0, balance: startingAmount, contributed: startingAmount }];
  let balance = startingAmount;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + monthlyContribution;
    points.push({ month: m, balance, contributed: startingAmount + monthlyContribution * m });
  }

  const last = points[points.length - 1];
  return {
    points,
    endingBalance: last.balance,
    totalContributed: last.contributed,
    growth: last.balance - last.contributed,
  };
}

// --- input validation -------------------------------------------------------

export const LIMITS = {
  amount: { min: 0, max: 1_000_000_000 },
  returnPct: { min: -50, max: 50 },
  years: { min: 1, max: 60 },
} as const;

export interface RawInputs {
  startingAmount: string;
  monthlyContribution: string;
  annualReturnPct: string;
  years: string;
}

export type ParsedInputs =
  | { ok: true; input: ProjectionInput }
  | { ok: false; errors: Partial<Record<keyof RawInputs, string>> };

export function parseInputs(raw: RawInputs): ParsedInputs {
  const errors: Partial<Record<keyof RawInputs, string>> = {};
  const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

  const start = num(raw.startingAmount);
  const monthly = num(raw.monthlyContribution);
  const ret = num(raw.annualReturnPct);
  const years = num(raw.years);

  if (!Number.isFinite(start) || start < LIMITS.amount.min || start > LIMITS.amount.max)
    errors.startingAmount = "Enter an amount from 0 up to 1,000,000,000.";
  if (!Number.isFinite(monthly) || monthly < LIMITS.amount.min || monthly > LIMITS.amount.max)
    errors.monthlyContribution = "Enter an amount from 0 up to 1,000,000,000.";
  if (!Number.isFinite(ret) || ret < LIMITS.returnPct.min || ret > LIMITS.returnPct.max)
    errors.annualReturnPct = "Enter a return between −50% and 50%.";
  if (!Number.isFinite(years) || years < LIMITS.years.min || years > LIMITS.years.max)
    errors.years = "Enter a horizon from 1 to 60 years.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    input: { startingAmount: start, monthlyContribution: monthly, annualReturn: ret / 100, years },
  };
}
