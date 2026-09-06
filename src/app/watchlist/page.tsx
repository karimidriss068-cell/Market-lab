import { Panel } from "@/components/ui/panel";

export default function WatchlistPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Watchlist</h1>
      <Panel className="mt-6 p-6">
        <p className="text-sm text-muted">Symbols you&apos;re tracking will show up here.</p>
      </Panel>
    </div>
  );
}
