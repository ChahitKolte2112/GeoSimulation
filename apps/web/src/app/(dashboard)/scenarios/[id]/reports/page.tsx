"use client";

import { use, useState, useEffect } from "react";
import { ReportViewer } from "@/components/report/report-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api-client";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import type { Report, ReportResponse } from "@geosim/shared-types";

export default function ReportsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get<ReportResponse>(`/api/reports/${id}`)
      .then((res) => {
        if (res.data) setReport(res.data);
      })
      .catch(() => {
        // No report yet
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      const res = await api.post<ReportResponse>("/api/reports/generate", {
        scenario_id: id,
      });
      if (res.data) setReport(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link href={`/scenarios/${id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Scenario
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Simulation Report</h1>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading report...</p>
      ) : report ? (
        <ReportViewer report={report} />
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <FileText className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No report generated yet.</p>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? "Generating Report..." : "Generate Report"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
