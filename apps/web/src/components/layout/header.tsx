"use client";

import { getCurrentUser } from "@/lib/auth";
import { Globe, User } from "lucide-react";

export function Header() {
  const user = getCurrentUser();

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center gap-2">
        <Globe className="h-5 w-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Geopolitics Simulation Platform</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">{user.name}</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
            {user.role}
          </span>
        </div>
      </div>
    </header>
  );
}
