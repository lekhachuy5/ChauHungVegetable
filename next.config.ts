import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=true → build thành web tĩnh (thư mục out/) cho GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH="/ChauHungVegetable" khi web nằm dưới đường dẫn con
 * (https://<user>.github.io/<repo>/).
 */
const isStaticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export",
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
        // Static export chưa hỗ trợ hai tính năng này.
        cacheComponents: false,
        partialPrefetching: false,
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),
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
