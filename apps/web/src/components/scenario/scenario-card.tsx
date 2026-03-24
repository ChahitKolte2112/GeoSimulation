"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Scenario } from "@geosim/shared-types";

interface ScenarioCardProps {
  scenario: Scenario;
}

const statusVariant: Record<string, "default" | "success" | "warning" | "danger" | "secondary"> = {
  draft: "secondary",
  running: "default",
  paused: "warning",
  completed: "success",
  failed: "danger",
};

export function ScenarioCard({ scenario }: ScenarioCardProps) {
  return (
    <Link href={`/scenarios/${scenario.id}`}>
      <Card className="transition-colors hover:bg-accent/50">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{scenario.title}</CardTitle>
            <Badge variant={statusVariant[scenario.status] || "secondary"}>
              {scenario.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {scenario.description || scenario.seed_text.slice(0, 150) + "..."}
          </p>
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <span>Turn {scenario.current_turn}/{scenario.max_turns}</span>
            <span>{formatDate(scenario.created_at)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
