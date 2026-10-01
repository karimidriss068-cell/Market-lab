import { WatchlistView } from "./watchlist-view";

export const metadata = { title: "Watchlist" };

export default function WatchlistPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Watchlist</h1>
      <p className="mt-2 text-sm text-muted">
        Symbols you&apos;re tracking, with live quotes and a Shariah-compliance screen.
      </p>
      <div className="mt-6">
        <WatchlistView />
      </div>
    </div>
  );
}
