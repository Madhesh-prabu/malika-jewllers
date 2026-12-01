import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/digigold", destination: "/gold-savings", permanent: true }];
  },
  experimental: {
    // Product photos are uploaded through admin server actions (max 5 MB each).
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
