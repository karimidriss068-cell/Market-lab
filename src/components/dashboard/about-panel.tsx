import Link from "next/link";
import { Panel } from "@/components/ui/panel";

const COLUMNS = [
  {
    heading: "What it is",
    body: "A market-research and learning workspace. Live charts, indicator and pattern detection, backtesting, portfolio analysis and planning calculators — all running on real market data.",
  },
  {
    heading: "Why it exists",
    body: "Most charting tools hand you signals without teaching you to judge them, and most learning tools never touch real data. Here every signal comes with a plain-English explanation of what it means and when it fails.",
  },
  {
    heading: "What it demonstrates",
    body: "Full-stack TypeScript (Next.js, a rate-limit-aware data layer) with the finance built from scratch: indicators, pattern detection, backtests, volatility and Sharpe ratio, concentration analysis. Anywhere data is approximate, it says so.",
  },
];

const LINKS = [
  { href: "#chart", label: "Explore a chart" },
  { href: "/portfolio", label: "Portfolio analysis" },
  { href: "/planner", label: "Goal planner" },
  { href: "/learn", label: "Learn" },
] as const;

/** First thing a new visitor sees — written for someone with no prior context on the project. */
export function AboutPanel() {
  return (
    <Panel className="p-4 sm:p-6">
      <div className="grid gap-6 md:grid-cols-3">
        {COLUMNS.map((c) => (
          <div key={c.heading}>
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted">{c.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">{c.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4">
        <ul className="flex flex-wrap gap-2">
          {LINKS.map((l) => (
            <li key={l.href}>
              {l.href.startsWith("#") ? (
                <a
                  href={l.href}
                  className="inline-block rounded-md bg-white px-3 py-1.5 text-sm font-medium text-base transition-opacity hover:opacity-90"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  href={l.href}
                  className="inline-block rounded-md border border-white/15 px-3 py-1.5 text-sm text-ink transition-colors hover:bg-white/10"
                >
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">Educational tool — not investment advice.</p>
      </div>
    </Panel>
  );
}
