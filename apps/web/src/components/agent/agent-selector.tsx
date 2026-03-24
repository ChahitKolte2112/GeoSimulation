"use client";

import { cn } from "@/lib/utils";
import type { Agent } from "@geosim/shared-types";

interface AgentSelectorProps {
  agents: Agent[];
  selectedId?: string;
  onSelect: (agent: Agent) => void;
}

const archetypeEmoji: Record<string, string> = {
  hegemon: "🦅",
  rising_power: "🐉",
  revisionist: "🐻",
  middle_power: "🏛️",
  rogue_state: "🎭",
  bloc: "🤝",
};

export function AgentSelector({ agents, selectedId, onSelect }: AgentSelectorProps) {
  return (
    <div className="space-y-1">
      <p className="mb-2 text-sm font-medium">Select an Agent</p>
      {agents.map((agent) => (
        <button
          key={agent.id}
          onClick={() => onSelect(agent)}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
            selectedId === agent.id
              ? "bg-primary/10 text-primary"
              : "hover:bg-accent"
          )}
        >
          <span className="text-lg">{archetypeEmoji[agent.archetype] || "🌍"}</span>
          <div className="flex-1">
            <p className="font-medium">{agent.name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {agent.archetype.replace("_", " ")} • Tension: {agent.tension_level.toFixed(0)}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
