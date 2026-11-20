import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['10.87.27.92'],
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
