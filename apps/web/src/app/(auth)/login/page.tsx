"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Globe } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Globe className="mx-auto h-10 w-10 text-primary" />
          <CardTitle className="mt-2 text-2xl">GeoSim</CardTitle>
          <p className="text-sm text-muted-foreground">
            Geopolitics Simulation Platform
          </p>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={() => router.push("/dashboard")}
          >
            Continue as Dev User
          </Button>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Full authentication will be added in a future release
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
