"use client";

interface TurnIndicatorProps {
  currentTurn: number;
  maxTurns: number;
  status: string;
}

export function TurnIndicator({ currentTurn, maxTurns, status }: TurnIndicatorProps) {
  const progress = maxTurns > 0 ? (currentTurn / maxTurns) * 100 : 0;

  const statusColors: Record<string, string> = {
    draft: "bg-gray-500",
    running: "bg-blue-500",
    paused: "bg-yellow-500",
    completed: "bg-green-500",
    failed: "bg-red-500",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${statusColors[status] || "bg-gray-500"} ${status === "running" ? "animate-pulse" : ""}`} />
          <span className="font-medium capitalize">{status}</span>
        </div>
        <span className="text-muted-foreground">
          Turn {currentTurn} / {maxTurns}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}
