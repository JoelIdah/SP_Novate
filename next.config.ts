import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [''],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/EOKQKl-5aj4/maxresdefault.jpg",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/BsdSXIFfGtg/maxresdefault.jpg",
      },
    ],
  },
};

export default nextConfig;
