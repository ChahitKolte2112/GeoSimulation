"use client";

import { tensionColor } from "@/lib/utils";
import type { RegionTension } from "@geosim/shared-types";

interface TensionSidebarProps {
  tensions: RegionTension[];
}

export function TensionSidebar({ tensions }: TensionSidebarProps) {
  const sorted = [...tensions].sort((a, b) => b.tension_level - a.tension_level);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium">Regional Tensions</h3>
      {sorted.length === 0 ? (
        <p className="text-xs text-muted-foreground">No tension data yet.</p>
      ) : (
        sorted.map((t) => (
          <div key={t.region_code} className="flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: tensionColor(t.tension_level) }}
            />
            <span className="flex-1 text-xs">
              {t.region_name || t.region_code}
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              {t.tension_level.toFixed(0)}
            </span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${t.tension_level}%`,
                  backgroundColor: tensionColor(t.tension_level),
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}
