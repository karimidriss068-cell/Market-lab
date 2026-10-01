import { BacktestSandbox } from "./backtest-sandbox";

export const metadata = {
  title: "Backtest — Market Lab",
  description: "Run simple rule-based strategies against historical data.",
};

export default function BacktestPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Backtest</h1>
      <p className="mt-2 text-sm text-muted">
        Pick a symbol and a rule-based strategy, then compare it against buy-and-hold over the
        same bars. Long-only, fills at each bar&apos;s close, no fees or slippage.
      </p>
      <div className="mt-6">
        <BacktestSandbox />
      </div>
    </div>
  );
}
