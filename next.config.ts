import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }
    ]
  },
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
