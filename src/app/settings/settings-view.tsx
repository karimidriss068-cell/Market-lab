"use client";

import { useEffect, useState } from "react";
import { Panel } from "@/components/ui/panel";

interface Status {
  twelveData: { configured: boolean };
  supabase: { configured: boolean };
}

function StatusBadge({ ok }: { ok: boolean }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
        ok ? "text-gain" : "text-loss"
      }`}
    >
      {ok ? "Configured" : "Not configured"}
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
      <Panel className="p-6">
        <h2 className="font-serif text-lg text-ink">Data provider</h2>
        <div className="mt-4 flex items-center justify-between border-b border-white/5 py-2">
          <div>
            <p className="text-sm text-ink">Twelve Data (market data)</p>
            <p className="text-xs text-muted">Quotes, historical bars, symbol search.</p>
          </div>
          {status ? <StatusBadge ok={status.twelveData.configured} /> : <span className="text-xs text-muted">—</span>}
        </div>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-ink">Supabase</p>
            <p className="text-xs text-muted">Reserved for account/auth — not used by any feature yet.</p>
          </div>
          {status ? <StatusBadge ok={status.supabase.configured} /> : <span className="text-xs text-muted">—</span>}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          These are configured via environment variables, not from this page — an API key is a
          server-side secret and this app has no user-account system to safely store one per
          person yet. To change a key: edit <code className="text-ink">.env.local</code> at the
          project root and restart the dev server. See{" "}
          <code className="text-ink">.env.local.example</code> for what&apos;s expected.
        </p>
      </Panel>

      <Panel className="p-6">
        <h2 className="font-serif text-lg text-ink">Twelve Data free-tier limits</h2>
        <p className="mt-2 text-sm text-muted">
          8 requests/minute, 800/day. Pages that pull many symbols at once (Market Overview,
          Watchlist with several symbols) pace their requests to stay under this and can take a
          minute or more to fully load — that&apos;s the free tier, not a bug. A paid Twelve Data
          plan would raise these limits; not something this app decides for you (see
          OVERNIGHT_LOG.md).
        </p>
      </Panel>

      <Panel className="p-6">
        <h2 className="font-serif text-lg text-ink">Local data</h2>
        <p className="mt-2 text-sm text-muted">
          Watchlist, portfolio positions, and quiz stats are stored in this browser&apos;s
          localStorage — private to this device and browser, not synced anywhere, and cleared if
          you clear site data. There is no account system yet to sync this across devices.
        </p>
      </Panel>
    </div>
  );
}
