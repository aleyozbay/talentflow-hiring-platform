import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // The inherited codebase contains legacy lint debt. TypeScript checks remain enabled.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
