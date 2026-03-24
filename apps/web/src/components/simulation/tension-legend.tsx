"use client";

export function TensionLegend() {
  const levels = [
    { label: "Low (0-20)", color: "#6b7280" },
    { label: "Moderate (20-40)", color: "#22c55e" },
    { label: "Elevated (40-60)", color: "#eab308" },
    { label: "High (60-80)", color: "#f97316" },
    { label: "Critical (80-100)", color: "#ef4444" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      {levels.map((level) => (
        <div key={level.label} className="flex items-center gap-1.5">
          <div
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: level.color }}
          />
          <span className="text-xs text-muted-foreground">{level.label}</span>
        </div>
      ))}
    </div>
  );
}
