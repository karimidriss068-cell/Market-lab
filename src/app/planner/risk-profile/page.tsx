import { PlannerTabs } from "@/components/planner/planner-tabs";
import { RiskQuestionnaire } from "@/components/planner/risk-questionnaire";

export const metadata = { title: "Risk profile" };

export default function RiskProfilePage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Planner</h1>
      <p className="mt-2 text-sm text-muted">
        Answer seven questions to see which generic example stock/bond mix fits your answers — and why.
      </p>
      <PlannerTabs />
      <div className="mt-6">
        <RiskQuestionnaire />
      </div>
    </div>
  );
}
