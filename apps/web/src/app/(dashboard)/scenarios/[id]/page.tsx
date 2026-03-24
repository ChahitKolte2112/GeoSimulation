"use client";

import { use, useState } from "react";
import { useScenario } from "@/hooks/use-scenario";
import { useSimulation } from "@/hooks/use-simulation";
import { useAgents } from "@/hooks/use-agents";
import { WorldMap } from "@/components/simulation/world-map";
import { EventFeed } from "@/components/simulation/event-feed";
import { TurnIndicator } from "@/components/simulation/turn-indicator";
import { TensionLegend } from "@/components/simulation/tension-legend";
import { TensionSidebar } from "@/components/dashboard/tension-sidebar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import Link from "next/link";
import { Play, MessageSquare, FileText, Syringe } from "lucide-react";

export default function ScenarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { scenario, isLoading: scenarioLoading } = useScenario(id);
  const { events, tensions, status, currentTurn, connected } = useSimulation({
    scenarioId: id,
    enabled: true,
  });
  const { agents } = useAgents(id);
  const [running, setRunning] = useState(false);
  const [injectText, setInjectText] = useState("");
  const [showInject, setShowInject] = useState(false);

  async function handleRun() {
    setRunning(true);
    try {
      await api.post(`/api/scenarios/${id}/run`);
    } catch (err) {
      console.error("Failed to start simulation:", err);
    } finally {
      setRunning(false);
    }
  }

  async function handleStep() {
    try {
      await api.post(`/api/scenarios/${id}/step`, { count: 1 });
    } catch (err) {
      console.error("Failed to step:", err);
    }
  }

  async function handleInject() {
    if (!injectText.trim()) return;
    try {
      await api.post(`/api/scenarios/${id}/inject`, { event_text: injectText });
      setInjectText("");
      setShowInject(false);
    } catch (err) {
      console.error("Failed to inject:", err);
    }
  }

  if (scenarioLoading) {
    return <div className="text-muted-foreground">Loading scenario...</div>;
  }

  if (!scenario) {
    return <div className="text-muted-foreground">Scenario not found</div>;
  }

  const displayStatus = status !== "draft" ? status : scenario.status;
  const displayTurn = currentTurn || scenario.current_turn;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{scenario.title}</h1>
            <Badge>{displayStatus}</Badge>
            {connected && (
              <span className="flex items-center gap-1 text-xs text-green-500">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Live
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {scenario.seed_text.slice(0, 200)}...
          </p>
        </div>
        <div className="flex gap-2">
          {displayStatus === "draft" && (
            <Button onClick={handleRun} disabled={running}>
              <Play className="mr-2 h-4 w-4" />
              {running ? "Starting..." : "Run Simulation"}
            </Button>
          )}
          {(displayStatus === "running" || displayStatus === "paused") && (
            <>
              <Button variant="outline" onClick={handleStep}>
                Step +1
              </Button>
              <Button variant="outline" onClick={() => setShowInject(!showInject)}>
                <Syringe className="mr-2 h-4 w-4" />
                Inject
              </Button>
            </>
          )}
          <Link href={`/scenarios/${id}/chat`}>
            <Button variant="outline">
              <MessageSquare className="mr-2 h-4 w-4" />
              Chat
            </Button>
          </Link>
          {displayStatus === "completed" && (
            <Link href={`/scenarios/${id}/reports`}>
              <Button variant="outline">
                <FileText className="mr-2 h-4 w-4" />
                Report
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Inject panel */}
      {showInject && (
        <Card>
          <CardContent className="flex gap-2 p-4">
            <input
              className="flex-1 rounded-md border bg-transparent px-3 py-1 text-sm"
              placeholder="Describe an event to inject into the simulation..."
              value={injectText}
              onChange={(e) => setInjectText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleInject()}
            />
            <Button size="sm" onClick={handleInject}>Inject Event</Button>
          </CardContent>
        </Card>
      )}

      {/* Turn progress */}
      <TurnIndicator
        currentTurn={displayTurn}
        maxTurns={scenario.max_turns}
        status={displayStatus}
      />

      {/* Main content grid */}
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          {/* World Map */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">World Tension Map</CardTitle>
                <TensionLegend />
              </div>
            </CardHeader>
            <CardContent>
              <WorldMap tensions={tensions} />
            </CardContent>
          </Card>

          {/* Event Feed */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Event Feed ({events.length} events)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <EventFeed events={events} maxHeight="400px" />
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Agents ({agents.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {agents.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No agents yet. Run the simulation to create agents.
                </p>
              ) : (
                <div className="space-y-2">
                  {agents.map((agent) => (
                    <div key={agent.id} className="flex items-center justify-between text-sm">
                      <span>{agent.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {agent.tension_level.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tensions</CardTitle>
            </CardHeader>
            <CardContent>
              <TensionSidebar tensions={tensions} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
