import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the workspace root to this project — a stray lockfile in a parent
  // directory otherwise makes Next.js infer the wrong root for file tracing.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
