import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // unpdf ships a serverless build of pdf.js; keep it out of the bundler
  serverExternalPackages: ["unpdf"],
  poweredByHeader: false,
  images: {
    // All images are local and already compressed WebP; serving them directly avoids
    // depending on the optimizer (sharp) behaving the same on every machine/host.
    unoptimized: true,
  },
};

export default nextConfig;
