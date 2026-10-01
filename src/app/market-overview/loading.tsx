import { Panel } from "@/components/ui/panel";
import { BREADTH_SAMPLE, SECTOR_ETFS } from "@/lib/marketOverview/constituents";

export default function Loading() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Market Overview</h1>
      <Panel className="mt-6 p-4 sm:p-6">
        <p className="text-sm text-muted">
          Loading sector and breadth data — pulling {BREADTH_SAMPLE.length} stocks and{" "}
          {SECTOR_ETFS.length} sector ETFs from a free-tier feed that caps requests at 8 symbols per
          minute. On a cold cache this can take a few minutes; it&apos;s cached for 20 minutes after
          that, so this wait only happens occasionally.
        </p>
      </Panel>
    </div>
  );
}
