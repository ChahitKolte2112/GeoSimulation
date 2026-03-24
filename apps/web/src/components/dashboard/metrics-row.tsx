"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Activity, AlertTriangle, Globe, Users } from "lucide-react";

interface MetricsRowProps {
  totalScenarios: number;
  activeSimulations: number;
  totalEvents: number;
  avgTension: number;
}

export function MetricsRow({
  totalScenarios,
  activeSimulations,
  totalEvents,
  avgTension,
}: MetricsRowProps) {
  const metrics = [
    {
      label: "Total Scenarios",
      value: totalScenarios,
      icon: Globe,
      color: "text-blue-500",
    },
    {
      label: "Active Simulations",
      value: activeSimulations,
      icon: Activity,
      color: "text-green-500",
    },
    {
      label: "Total Events",
      value: totalEvents,
      icon: AlertTriangle,
      color: "text-yellow-500",
    },
    {
      label: "Avg Tension",
      value: `${avgTension.toFixed(0)}%`,
      icon: Users,
      color: "text-red-500",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card key={metric.label}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className={`rounded-lg bg-accent p-2 ${metric.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metric.value}</p>
                <p className="text-xs text-muted-foreground">{metric.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
