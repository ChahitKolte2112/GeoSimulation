"use client";

import { memo, useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import { GEO_URL } from "@/lib/map-utils";
import { tensionColor } from "@/lib/utils";
import type { RegionTension } from "@geosim/shared-types";

interface WorldMapProps {
  tensions: RegionTension[];
  onRegionClick?: (regionCode: string) => void;
}

function WorldMapInner({ tensions, onRegionClick }: WorldMapProps) {
  const tensionMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of tensions) {
      map[t.region_code] = t.tension_level;
    }
    return map;
  }, [tensions]);

  return (
    <div className="w-full overflow-hidden rounded-lg border bg-card">
      <ComposableMap
        projectionConfig={{ scale: 147 }}
        className="h-full w-full"
        style={{ width: "100%", height: "auto" }}
      >
        <ZoomableGroup>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const isoA2 = geo.properties?.ISO_A2 || "";
                const tension = tensionMap[isoA2];
                const fillColor = tension !== undefined ? tensionColor(tension) : "#1e293b";

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onClick={() => isoA2 && onRegionClick?.(isoA2)}
                    style={{
                      default: {
                        fill: fillColor,
                        stroke: "#334155",
                        strokeWidth: 0.5,
                        outline: "none",
                      },
                      hover: {
                        fill: tension !== undefined ? fillColor : "#334155",
                        stroke: "#94a3b8",
                        strokeWidth: 1,
                        outline: "none",
                        cursor: "pointer",
                      },
                      pressed: {
                        fill: fillColor,
                        outline: "none",
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}

export const WorldMap = memo(WorldMapInner);
