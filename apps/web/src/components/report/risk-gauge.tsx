"use client";

import { tensionColor } from "@/lib/utils";

interface RiskGaugeProps {
  value: number;
  size?: number;
  label?: string;
}

export function RiskGauge({ value, size = 150, label }: RiskGaugeProps) {
  const normalizedValue = Math.max(0, Math.min(100, value));
  const color = tensionColor(normalizedValue);

  const riskLabel =
    normalizedValue >= 80 ? "Critical" :
    normalizedValue >= 60 ? "High" :
    normalizedValue >= 40 ? "Elevated" :
    normalizedValue >= 20 ? "Moderate" : "Low";

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative flex items-center justify-center rounded-full border-4"
        style={{
          width: size,
          height: size,
          borderColor: color,
        }}
      >
        <div className="text-center">
          <span className="text-3xl font-bold" style={{ color }}>
            {normalizedValue.toFixed(0)}
          </span>
          <p className="text-xs text-muted-foreground">/100</p>
        </div>
      </div>
      <span className="text-sm font-medium" style={{ color }}>
        {label || riskLabel}
      </span>
    </div>
  );
}
