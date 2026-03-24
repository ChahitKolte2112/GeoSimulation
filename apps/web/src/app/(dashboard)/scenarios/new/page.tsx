import { ScenarioBuilder } from "@/components/scenario/scenario-builder";

export default function NewScenarioPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create New Scenario</h1>
        <p className="text-sm text-muted-foreground">
          Describe a geopolitical scenario to simulate
        </p>
      </div>
      <ScenarioBuilder />
    </div>
  );
}
