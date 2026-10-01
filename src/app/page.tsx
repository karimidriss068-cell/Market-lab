import { SymbolChart } from "@/components/dashboard/symbol-chart";
import { AboutPanel } from "@/components/dashboard/about-panel";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Market Lab</h1>
      <p className="mt-2 text-sm text-muted">
        Learn to read the market with real data — and see the reasoning behind every signal.
      </p>

      <div className="mt-6">
        <AboutPanel />
      </div>

      <section id="chart" className="mt-8 scroll-mt-6">
        <h2 className="font-serif text-lg text-ink">Chart explorer</h2>
        <p className="mt-1 text-sm text-muted">
          Pick a symbol, interval and range. Turn on indicators and patterns, then hover or click
          them to see what they mean and how reliable they are.
        </p>
        <div className="mt-4">
          <SymbolChart />
        </div>
      </section>
    </div>
  );
}
