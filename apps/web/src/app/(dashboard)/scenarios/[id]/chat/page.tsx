"use client";

import { use, useState } from "react";
import { useAgents } from "@/hooks/use-agents";
import { AgentChat } from "@/components/agent/agent-chat";
import { AgentSelector } from "@/components/agent/agent-selector";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Agent } from "@geosim/shared-types";

export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { agents, isLoading } = useAgents(id);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link href={`/scenarios/${id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Scenario
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Agent Chat</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Agent selector sidebar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Agents</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading agents...</p>
            ) : agents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No agents available. Run the simulation first.
              </p>
            ) : (
              <AgentSelector
                agents={agents}
                selectedId={selectedAgent?.id}
                onSelect={setSelectedAgent}
              />
            )}
          </CardContent>
        </Card>

        {/* Chat area */}
        <Card className="min-h-[500px]">
          {selectedAgent ? (
            <AgentChat
              agentId={selectedAgent.id}
              agentName={selectedAgent.name}
              scenarioId={id}
            />
          ) : (
            <div className="flex h-full items-center justify-center p-8">
              <p className="text-muted-foreground">
                Select an agent from the sidebar to start chatting
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
