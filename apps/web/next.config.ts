import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@geosim/shared-types"],
};

export default nextConfig;
