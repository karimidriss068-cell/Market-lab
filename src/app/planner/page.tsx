import { PlannerTabs } from "@/components/planner/planner-tabs";
import { GoalCalculator } from "@/components/planner/goal-calculator";

export const metadata = { title: "Goal planner" };

export default function PlannerPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Planner</h1>
      <p className="mt-2 text-sm text-muted">
        See how a starting amount and steady contributions can compound over time.
      </p>
      <PlannerTabs />
      <div className="mt-6">
        <GoalCalculator />
      </div>
    </div>
  );
}
