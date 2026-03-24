"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api-client";
import type { ScenarioResponse } from "@geosim/shared-types";

export function ScenarioBuilder() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [seedText, setSeedText] = useState("");
  const [maxTurns, setMaxTurns] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !seedText.trim()) {
      setError("Title and seed text are required");
      return;
    }
    if (seedText.trim().length < 10) {
      setError("Seed text must be at least 10 characters");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post<ScenarioResponse>("/api/scenarios", {
        title: title.trim(),
        seed_text: seedText.trim(),
        max_turns: maxTurns,
      });

      if (res.data) {
        router.push(`/scenarios/${res.data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create scenario");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Create New Scenario</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., South China Sea Escalation 2025"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Scenario Seed Text
            </label>
            <textarea
              value={seedText}
              onChange={(e) => setSeedText(e.target.value)}
              placeholder="Describe the geopolitical scenario you want to simulate. Include relevant nations, tensions, recent events, and the situation you want to explore..."
              className="flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              rows={8}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              The more detailed your seed text, the more realistic the simulation.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Maximum Turns
            </label>
            <Input
              type="number"
              min={1}
              max={100}
              value={maxTurns}
              onChange={(e) => setMaxTurns(parseInt(e.target.value) || 10)}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Each turn represents agents making decisions and events unfolding.
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating..." : "Create Scenario"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
