import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    // Local generated reel posters are served with a ?v= art-revision query;
    // a localPatterns entry without `search` allows any query string.
    localPatterns: [
      {
        pathname: "/reels/**",
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images-assets.nasa.gov",
        pathname: "/image/**",
      },
      {
        protocol: "https",
        hostname: "images-api.nasa.gov",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
