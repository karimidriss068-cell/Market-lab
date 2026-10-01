import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { getTermOfTheDay } from "@/lib/flashcards";

export const metadata = { title: "Learn" };

// Shows today's term, so it must render per request rather than be frozen at build time.
export const dynamic = "force-dynamic";

export default function LearnPage() {
  const termOfDay = getTermOfTheDay();

  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Learn</h1>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Panel className="p-4 sm:p-6">
          <h2 className="font-serif text-lg text-ink">Practice mode</h2>
          <p className="mt-2 text-sm text-muted">
            A random real chart, cut off early — predict what happens next, pick the signal(s)
            you&apos;re reading it from, then see which ones actually called it right. Accuracy
            tracked over time.
          </p>
          <Link
            href="/learn/practice"
            className="mt-4 inline-block rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90"
          >
            Start practicing
          </Link>
        </Panel>

        <Panel className="p-4 sm:p-6">
          <h2 className="font-serif text-lg text-ink">Flashcards</h2>
          <p className="mt-2 text-xs uppercase tracking-wide text-muted">Today&apos;s term</p>
          <p className="mt-1 font-mono text-sm text-ink">{termOfDay.term}</p>
          <p className="mt-4 text-sm text-muted">
            SIE/Series 7 exam-prep terms — regulation, order types, equities, fixed income,
            options, margin, and charting.
          </p>
          <Link
            href="/learn/flashcards"
            className="mt-4 inline-block rounded-md bg-white px-4 py-2 text-sm font-medium text-base transition-opacity hover:opacity-90"
          >
            Study flashcards
          </Link>
        </Panel>
      </div>
    </div>
  );
}
