import type { NextConfig } from "next";

const isGitHubPagesBuild =
  process.env.GITHUB_PAGES === "true" ||
  process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(isGitHubPagesBuild
    ? {
        output: "export" as const,
        basePath: "/BELA",
        assetPrefix: "/BELA/",
        trailingSlash: true,
        pageExtensions: ["tsx"],
        images: { unoptimized: true },
        env: { NEXT_PUBLIC_STATIC_EXPORT: "true" },
      }
    : {}),
  images: {
    ...(isGitHubPagesBuild ? { unoptimized: true } : {}),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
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
