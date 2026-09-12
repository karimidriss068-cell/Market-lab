import Link from "next/link";
import { Panel } from "@/components/ui/panel";

export default function LearnPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Learn</h1>
      <Panel className="mt-6 p-6">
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
    </div>
  );
}
