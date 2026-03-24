"use client";

import { useScenarios } from "@/hooks/use-scenario";
import { ScenarioCard } from "@/components/scenario/scenario-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function ScenariosPage() {
  const { scenarios, isLoading } = useScenarios();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scenarios</h1>
          <p className="text-sm text-muted-foreground">
            Manage your geopolitical simulation scenarios
          </p>
        </div>
        <Link href="/scenarios/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Scenario
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading scenarios...</p>
      ) : scenarios.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-muted-foreground">No scenarios found.</p>
          <Link href="/scenarios/new">
            <Button variant="outline" className="mt-4">
              Create Your First Scenario
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} />
          ))}
        </div>
      )}
    </div>
  );
}
