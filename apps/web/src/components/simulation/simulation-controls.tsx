"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { Play, Pause, SkipForward, RotateCcw } from "lucide-react";

interface SimulationControlsProps {
  scenarioId: string;
  status: string;
  onStatusChange?: (status: string) => void;
}

export function SimulationControls({
  scenarioId,
  status,
  onStatusChange,
}: SimulationControlsProps) {
  const [loading, setLoading] = useState(false);

  async function handleRun() {
    setLoading(true);
    try {
      await api.post(`/api/scenarios/${scenarioId}/run`);
      onStatusChange?.("running");
    } catch (err) {
      console.error("Failed to run:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStep(count: number = 1) {
    setLoading(true);
    try {
      await api.post(`/api/scenarios/${scenarioId}/step`, { count });
    } catch (err) {
      console.error("Failed to step:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handlePause() {
    // Pause is handled by not running additional turns
    // The simulation engine checks status before each turn
    try {
      await api.put(`/api/scenarios/${scenarioId}`, { status: "paused" });
      onStatusChange?.("paused");
    } catch (err) {
      console.error("Failed to pause:", err);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {status === "draft" && (
        <Button onClick={handleRun} disabled={loading} size="sm">
          <Play className="mr-1 h-4 w-4" />
          Run
        </Button>
      )}

      {status === "running" && (
        <Button onClick={handlePause} variant="outline" size="sm">
          <Pause className="mr-1 h-4 w-4" />
          Pause
        </Button>
      )}

      {status === "paused" && (
        <>
          <Button onClick={handleRun} disabled={loading} size="sm">
            <Play className="mr-1 h-4 w-4" />
            Resume
          </Button>
        </>
      )}

      {(status === "running" || status === "paused") && (
        <>
          <Button onClick={() => handleStep(1)} disabled={loading} variant="outline" size="sm">
            <SkipForward className="mr-1 h-4 w-4" />
            +1 Turn
          </Button>
          <Button onClick={() => handleStep(5)} disabled={loading} variant="outline" size="sm">
            <SkipForward className="mr-1 h-4 w-4" />
            +5 Turns
          </Button>
        </>
      )}

      {status === "completed" && (
        <div className="flex items-center gap-2 text-sm text-green-500">
          <RotateCcw className="h-4 w-4" />
          Simulation Complete
        </div>
      )}

      {status === "failed" && (
        <div className="flex items-center gap-2 text-sm text-red-500">
          Simulation Failed
          <Button onClick={handleRun} disabled={loading} size="sm" variant="destructive">
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
