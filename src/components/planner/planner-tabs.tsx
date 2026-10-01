"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/planner", label: "Goal calculator" },
  { href: "/planner/risk-profile", label: "Risk profile" },
] as const;

export function PlannerTabs() {
  const pathname = usePathname();
  return (
    <nav className="mt-4 flex flex-wrap gap-1" aria-label="Planner sections">
      {TABS.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors ${
              active ? "bg-white text-base" : "text-muted hover:bg-white/10 hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
