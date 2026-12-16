import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // unpdf ships a serverless build of pdf.js; keep it out of the bundler
  serverExternalPackages: ["unpdf"],
  poweredByHeader: false,
};

export default nextConfig;
