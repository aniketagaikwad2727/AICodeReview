import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "choosy-depose-poncho.ngrok-free.dev",
  ],

  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;