"use client";

import { useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { severityColor, formatDate } from "@/lib/utils";
import type { SimulationEvent } from "@geosim/shared-types";

interface EventFeedProps {
  events: SimulationEvent[];
  maxHeight?: string;
}

const eventTypeIcons: Record<string, string> = {
  diplomatic: "🤝",
  military: "⚔️",
  economic: "💰",
  intelligence: "🔍",
  humanitarian: "🏥",
  cyber: "💻",
  trade: "📦",
  alliance: "🤝",
  sanction: "🚫",
  negotiation: "📋",
};

export function EventFeed({ events, maxHeight = "500px" }: EventFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  if (events.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
        No events yet. Start a simulation to see events here.
      </div>
    );
  }

  return (
    <ScrollArea maxHeight={maxHeight} className="pr-2">
      <div className="space-y-2">
        {events.map((event) => (
          <div
            key={event.id}
            className="rounded-lg border bg-card p-3 transition-colors hover:bg-accent/50"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base">
                  {eventTypeIcons[event.event_type] || "📌"}
                </span>
                <div>
                  <p className="text-sm font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.agent_name} • Turn {event.turn_number}
                  </p>
                </div>
              </div>
              <Badge className={severityColor(event.severity)}>
                {event.severity}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {event.description}
            </p>
            {event.target_region && (
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <span>Region: {event.target_region}</span>
                {event.tension_delta !== 0 && (
                  <span className={event.tension_delta > 0 ? "text-red-400" : "text-green-400"}>
                    {event.tension_delta > 0 ? "+" : ""}{event.tension_delta.toFixed(1)} tension
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
