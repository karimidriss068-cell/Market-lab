import { Panel } from "@/components/ui/panel";

export default function PortfolioPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Portfolio</h1>
      <Panel className="mt-6 p-6">
        <p className="text-sm text-muted">Your holdings and performance will show up here.</p>
      </Panel>
    </div>
  );
}
