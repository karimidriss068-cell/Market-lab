import { PortfolioView } from "./portfolio-view";

export const metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Portfolio</h1>
      <p className="mt-2 text-sm text-muted">
        Track positions with why you opened them — a trade journal, not just a P&amp;L tracker.
      </p>
      <div className="mt-6">
        <PortfolioView />
      </div>
    </div>
  );
}
