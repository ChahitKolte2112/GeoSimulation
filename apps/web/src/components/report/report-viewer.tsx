"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiskGauge } from "./risk-gauge";
import type { Report } from "@geosim/shared-types";

interface ReportViewerProps {
  report: Report;
}

export function ReportViewer({ report }: ReportViewerProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">{report.title}</h2>
        <p className="text-sm text-muted-foreground">
          Generated: {new Date(report.generated_at).toLocaleString()}
        </p>
      </div>

      {/* Overall Risk */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
          <RiskGauge value={report.overall_risk_score} size={200} />
        </CardContent>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {report.executive_summary}
          </p>
        </CardContent>
      </Card>

      {/* Risk Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {report.risk_metrics.map((metric, i) => (
              <div key={i} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{metric.category}</span>
                  <Badge
                    variant={
                      metric.trend === "rising" ? "danger" :
                      metric.trend === "declining" ? "success" : "secondary"
                    }
                  >
                    {metric.trend}
                  </Badge>
                </div>
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Score</span>
                    <span>{metric.score}/100</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{metric.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Agent Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Agent Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {report.agent_analysis.map((agent, i) => (
              <div key={i} className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{agent.agent_name}</span>
                  <Badge variant="outline">{agent.country_code}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {agent.behavior_summary}
                </p>
                {agent.key_actions.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {agent.key_actions.map((action, j) => (
                      <li key={j} className="text-xs text-muted-foreground">
                        • {action}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2">
            {report.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="font-mono text-muted-foreground">{i + 1}.</span>
                <span>{rec}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
