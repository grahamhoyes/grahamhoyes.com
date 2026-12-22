import path from "node:path";

import createMDX from "@next/mdx";

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    // Treat .md files as MDX too
    format: "mdx",
    // Turbopack can only pass plugins to the MDX loader by path, not as functions
    remarkPlugins: [path.resolve("lib/mdx/remark-preset.mjs")],
    rehypePlugins: [path.resolve("lib/mdx/rehype-preset.mjs")],
  },
});

/**
 * @type {import('next').NextConfig}
 **/
const config = () => {
  const plugins = [withMDX];

  /**
   * @type {import('next').NextConfig}
   **/
  const nextConfig = {
    reactStrictMode: true,
    pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
    output: "export",
    images: {
      // Using cloudflare pages, we don't have the nextjs image api
      unoptimized: true,
    },
    turbopack: {
      rules: {
        "*.svg": {
          loaders: ["@svgr/webpack"],
          as: "*.js",
        },
        // Source text of content files, for lib/content.ts
        "*.{md,mdx}": {
          condition: { query: "?raw" },
          type: "text",
        },
      },
    },
    agentRules: false,
    experimental: {
      agentUpgrade: false,
      agentFeedback: false,
      // The build cache can't detect changes to the MDX plugins, because the MDX
      // loader imports them from the paths above outside Turbopack. Changing the
      // plugins could result in stale content if the cache is enabled.
      turbopackFileSystemCacheForBuild: false,
    },
    allowedDevOrigins: process.env.DEV_ORIGINS
      ? process.env.DEV_ORIGINS.split(",")
      : [],
  };

  return plugins.reduce((cfg, plugin) => plugin(cfg), nextConfig);
};

export default config;
