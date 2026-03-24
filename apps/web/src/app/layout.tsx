import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoSim — Geopolitics Simulation Platform",
  description: "Multi-agent AI geopolitical simulation and analysis platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
