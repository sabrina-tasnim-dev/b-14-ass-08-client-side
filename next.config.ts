import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  redirects() {
    return [
      {
        source: "/register",
        destination: "/auth/sign-up",
        permanent: false,
      },
      {
        source: "/login",
        destination: "/auth/sign-in",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", 
      hostname: "**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
