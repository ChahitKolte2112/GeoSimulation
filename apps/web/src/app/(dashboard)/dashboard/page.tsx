"use client";

import { useScenarios } from "@/hooks/use-scenario";
import { MetricsRow } from "@/components/dashboard/metrics-row";
import { ScenarioCard } from "@/components/scenario/scenario-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const { scenarios, total, isLoading } = useScenarios();

  const activeCount = scenarios.filter((s) => s.status === "running").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your geopolitical simulations
          </p>
        </div>
        <Link href="/scenarios/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Scenario
          </Button>
        </Link>
      </div>

      <MetricsRow
        totalScenarios={total}
        activeSimulations={activeCount}
        totalEvents={0}
        avgTension={0}
      />

      <Card>
        <CardHeader>
          <CardTitle>Recent Scenarios</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : scenarios.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">No scenarios yet.</p>
              <Link href="/scenarios/new">
                <Button variant="outline" className="mt-4">
                  Create Your First Scenario
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {scenarios.slice(0, 6).map((scenario) => (
                <ScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
