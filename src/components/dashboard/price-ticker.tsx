import type { Quote } from "@/lib/marketdata/provider";

/**
 * The chart's "key number" — current price and change vs. the provider's
 * own previous close (not derived from bars — crypto trades 24/7, so "the
 * previous bar" isn't the same thing as an official previous close there).
 * This is one of the design system's sanctioned full-opacity-white spots;
 * everything else on the page should stay muted by comparison.
 */
export function PriceTicker({ quote }: { quote: Quote }) {
  const isUp = quote.change >= 0;

  return (
    <div className="flex items-baseline gap-3">
      <span className="font-serif text-sm text-muted">{quote.symbol}</span>
      <span className="font-mono text-4xl font-medium text-white">{quote.price.toFixed(2)}</span>
      <span className={`font-mono text-sm ${isUp ? "text-gain" : "text-loss"}`}>
        {isUp ? "+" : ""}
        {quote.change.toFixed(2)} ({isUp ? "+" : ""}
        {quote.changePercent.toFixed(2)}%)
      </span>
    </div>
  );
}
