import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function severityColor(severity: string): string {
  switch (severity) {
    case "critical": return "text-red-500 bg-red-500/10";
    case "high": return "text-orange-500 bg-orange-500/10";
    case "medium": return "text-yellow-500 bg-yellow-500/10";
    case "low": return "text-green-500 bg-green-500/10";
    default: return "text-gray-500 bg-gray-500/10";
  }
}

export function tensionColor(tension: number): string {
  if (tension >= 80) return "#ef4444";
  if (tension >= 60) return "#f97316";
  if (tension >= 40) return "#eab308";
  if (tension >= 20) return "#22c55e";
  return "#6b7280";
}
