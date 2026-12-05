import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: deployed to Netlify from the `out` folder.
  output: "export",
  images: { unoptimized: true }, // images are pre-optimized by scripts/prepare-assets.mjs
  trailingSlash: false,
  reactStrictMode: true,
};

export default nextConfig;
