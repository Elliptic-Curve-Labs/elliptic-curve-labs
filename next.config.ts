import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  serverExternalPackages: ["node-seal", "snarkjs"],
  outputFileTracingIncludes: { "/api/research/*": ["./public/research/**/*"] },
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react", "motion"],
  },
};

export default nextConfig;
