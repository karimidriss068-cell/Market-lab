import { SymbolChart } from "@/components/dashboard/symbol-chart";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Dashboard</h1>
      <p className="mt-2 text-sm text-muted">OHLCV from Twelve Data — pick an interval and range.</p>
      <div className="mt-6">
        <SymbolChart />
      </div>
    </div>
  );
}
