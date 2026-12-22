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

// You might need to insert additional domains in script-src if you are using external services
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' giscus.app;
  style-src 'self' 'unsafe-inline';
  img-src * blob: data:;
  media-src 'none';
  connect-src *;
  font-src 'self';
  frame-src giscus.app
`;

// Security headers aren't needed in static export mode
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: "Content-Security-Policy",
    value: ContentSecurityPolicy.replace(/\n/g, ""),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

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
    // Headers aren't used in static export mode
    // async headers() {
    //   return [
    //     {
    //       source: "/(.*)",
    //       headers: securityHeaders,
    //     },
    //   ];
    // },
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
