import { getMarketOverview, MarketOverviewError } from "@/lib/marketOverview";
import { BREADTH_SAMPLE } from "@/lib/marketOverview/constituents";
import { Panel } from "@/components/ui/panel";
import { SectorHeatmap } from "@/components/market-overview/sector-heatmap";
import { BreadthStats } from "@/components/market-overview/breadth-stats";

export const metadata = { title: "Market overview" };

// This page fetches ~12 live symbols server-side on every load — it can't be
// statically prerendered at build time (the build worker has no real API
// key/network budget and was timing out after 3 retries, failing `next
// build` outright). Forcing dynamic rendering makes it render per-request
// like the rest of the data-backed pages, which is what it needed anyway.
export const dynamic = "force-dynamic";

export default async function MarketOverviewPage() {
  let data: Awaited<ReturnType<typeof getMarketOverview>> | null = null;
  let error: string | null = null;

  try {
    data = await getMarketOverview();
  } catch (err) {
    error = err instanceof MarketOverviewError ? err.message : "Failed to load market overview.";
  }

  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Market Overview</h1>
      <p className="mt-2 text-sm text-muted">
        Sector performance and market breadth — reading the market as a whole, not just one ticker.
      </p>

      <Panel className="mt-6 p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">
          What is &quot;market breadth,&quot; and why does it matter?
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
          <p>
            The S&amp;P 500 is a single number, but it&apos;s not one thing moving — it&apos;s roughly
            500 things moving, weighted so the biggest companies count the most. That means the index
            can rise on a given day even while most of the individual stocks in it fall, if a handful
            of mega-caps (think the largest tech names) go up enough to outweigh everyone else.
            <strong className="text-ink"> Breadth</strong> is the set of measures that look past the
            headline number to ask: how many stocks are actually participating in this move?
          </p>
          <p>
            The two breadth measures below are simple but widely watched. <strong className="text-ink">
            Advancers vs. decliners</strong> just counts how many stocks rose vs. fell today — a market
            up on narrow breadth (few advancers) is read very differently from one up on broad
            participation.{" "}
            <strong className="text-ink">% above the 50-day moving average</strong> is a slower,
            intermediate-term read: it tells you what fraction of stocks are in a multi-week uptrend
            right now, regardless of what the index did today specifically.
          </p>
          <p>
            Neither number predicts direction on its own. What breadth is good for is a sanity check:
            a rally built on broad participation is generally considered healthier and more durable
            than one propped up by a small handful of stocks — a pattern sometimes called a
            &quot;narrow&quot; or &quot;unhealthy&quot; rally. It&apos;s one input among many, not a
            trading signal by itself.
          </p>
        </div>
      </Panel>

      {error && (
        <Panel className="mt-6 p-4 sm:p-6">
          <p className="text-sm text-loss">{error}</p>
        </Panel>
      )}

      {data && (
        <>
          <Panel className="mt-6 p-4 sm:p-6">
            <h2 className="font-serif text-lg text-ink">Breadth</h2>
            <p className="mt-1 text-xs text-muted">
              Based on a sample of {BREADTH_SAMPLE.length} large S&amp;P 500 constituents (not the full
              index — see the note below), as of{" "}
              {new Date(data.fetchedAt).toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              })}
              .
            </p>
            <div className="mt-4">
              <BreadthStats breadth={data.breadth} />
            </div>
          </Panel>

          <Panel className="mt-6 p-4 sm:p-6">
            <h2 className="font-serif text-lg text-ink">Sector Heatmap</h2>
            <p className="mt-1 text-xs text-muted">
              Daily % change of the 11 SPDR sector ETFs. Tile size ≈ approximate S&amp;P 500 sector
              weight. Color intensity (not hue) shows magnitude — green for up, brick red for down.
            </p>
            <div className="mt-4">
              <SectorHeatmap sectors={data.sectors} />
            </div>
          </Panel>

          <Panel className="mt-6 p-4 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink">
              A note on this page&apos;s data
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Free market-data feeds meter API credits per symbol, so pulling live data for all 500
              S&amp;P 500 constituents on every page load isn&apos;t practical here. This page uses the
              11 SPDR sector ETFs as sector-performance proxies — standard practice on most sector
              heatmaps you&apos;ll see elsewhere, not a shortcut unique to this app — and a{" "}
              {BREADTH_SAMPLE.length}-stock sample of large, well-known constituents for the breadth
              stats.
            </p>
            <p className="mt-2 font-mono text-[11px] text-muted">{BREADTH_SAMPLE.join(", ")}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              That sample skews toward mega-caps by necessity, so its breadth reading won&apos;t always
              track the true 500-stock breadth closely — if mega-caps happen to be leading the market
              on a given day, this sample will look healthier than the full index actually is; if
              they&apos;re lagging, it&apos;ll look weaker. It&apos;s a directional approximation, not a
              stand-in for the real thing. Both datasets refresh roughly every 20 minutes. This is a
              real, common tradeoff in market-data tooling, worth understanding rather than a hidden
              limitation.
            </p>
          </Panel>
        </>
      )}
    </div>
  );
}
