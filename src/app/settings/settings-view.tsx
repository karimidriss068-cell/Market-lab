"use client";

import { useEffect, useState } from "react";
import { Panel } from "@/components/ui/panel";

interface Status {
  twelveData: { configured: boolean };
}

function StatusBadge({ ok }: { ok: boolean }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
        ok ? "text-gain" : "text-loss"
      }`}
    >
      {ok ? "Connected" : "Unavailable"}
    </span>
  );
}

export function SettingsView() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/settings/status")
      .then((res) => res.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Data provider</h2>
        <div className="mt-4 flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-ink">Twelve Data (market data)</p>
            <p className="text-xs text-muted">Quotes, historical bars and symbol search.</p>
          </div>
          {status ? <StatusBadge ok={status.twelveData.configured} /> : <span className="text-xs text-muted">—</span>}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          The provider&apos;s API key is a server-side secret: it lives in the server&apos;s
          environment and is never sent to your browser.
        </p>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Free-tier limits</h2>
        <p className="mt-2 text-sm text-muted">
          Market data comes from Twelve Data&apos;s free plan: 8 requests per minute and 800 per day.
          Pages that pull many symbols at once (Market Overview, a Watchlist with several symbols)
          pace their requests to stay under that, so they can take a minute or more to fully load.
          That&apos;s the data plan&apos;s limit, not a bug — a paid plan would raise it.
        </p>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <h2 className="font-serif text-lg text-ink">Your data</h2>
        <p className="mt-2 text-sm text-muted">
          Watchlists, positions (including share counts and notes) and quiz stats stay in this
          browser&apos;s local storage and are never uploaded. Only ticker symbols are sent to fetch
          prices. Clearing your browser&apos;s site data removes them, and they don&apos;t follow you to
          another device.
        </p>
      </Panel>
    </div>
  );
}
