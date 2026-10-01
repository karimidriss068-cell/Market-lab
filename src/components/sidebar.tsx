"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/market-overview", label: "Market Overview" },
  { href: "/backtest", label: "Backtest" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/planner", label: "Planner" },
  { href: "/learn", label: "Learn" },
  { href: "/settings", label: "Settings" },
] as const;

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-2">
      {NAV_ITEMS.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? "bg-white text-base" : "text-muted hover:bg-white/5 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Author credit, pinned to the bottom of both the desktop sidebar and the
// mobile drawer so it's visible wherever someone lands, without competing
// with the primary nav above it.
function AuthorCredit() {
  return (
    <div className="border-t border-white/10 px-4 py-4 text-xs text-muted">
      Built by{" "}
      <a
        href="https://github.com/karimidriss068-cell"
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-ink hover:underline"
      >
        Karim Idriss
      </a>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop: sticky column, always visible from md up (stays in view while the page scrolls). */}
      <aside className="hidden h-screen w-56 shrink-0 flex-col self-start border-r border-white/10 bg-panel md:sticky md:top-0 md:flex">
        <div className="px-4 py-5">
          <span className="font-serif text-lg tracking-tight text-white">Market Lab</span>
        </div>
        <NavLinks pathname={pathname} />
        <AuthorCredit />
      </aside>

      {/* Mobile: a top bar with a hamburger that opens an off-canvas drawer,
          below md. The fixed sidebar above would otherwise eat most of a
          375px viewport's width. */}
      <header className="flex items-center justify-between border-b border-white/10 bg-panel px-4 py-4 md:hidden">
        <span className="font-serif text-lg tracking-tight text-white">Market Lab</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-ink hover:bg-white/10"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2.5 5h15M2.5 10h15M2.5 15h15" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-white/10 bg-panel">
            <div className="flex items-center justify-between px-4 py-5">
              <span className="font-serif text-lg tracking-tight text-white">Market Lab</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-2 text-muted hover:bg-white/10 hover:text-ink"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 3l12 12M15 3L3 15" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            <AuthorCredit />
          </aside>
        </div>
      )}
    </>
  );
}
