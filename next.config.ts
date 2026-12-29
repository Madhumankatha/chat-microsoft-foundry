import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Azure SDK runs in a Node.js serverless function, never in the browser.
};

export default nextConfig;
