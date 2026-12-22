import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  register: true,
  disable: process.env.NODE_ENV !== "production",
  fallbacks: {
    document: "/~offline",
  },
  workboxOptions: {
    cleanupOutdatedCaches: true,
    clientsClaim: true,
    skipWaiting: true,
  },
});

// The calculators now live on the public landing page (/welcome#calc).
// Keep the old dedicated URLs alive so existing links and search results
// keep working.
const LEGACY_CALCULATOR_PAGES = [
  "/fitness-calculator",
  "/bmi-calculator",
  "/bmr-calculator",
  "/tdee-calculator",
  "/body-fat-calculator",
];

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nutribd.com"
).replace(/\/$/, "");

// RFC 8288 Link header advertising the agent-facing representations.
const AGENT_LINK_HEADER = [
  `<${SITE_URL}/llms.txt>; rel="describedby"; type="text/plain"`,
  `<${SITE_URL}/md/welcome>; rel="alternate"; type="text/markdown"`,
  `<${SITE_URL}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`,
].join(", ");

/** @type {import("next").NextConfig} */
const nextConfig = {
  turbopack: {},
  async headers() {
    return [
      {
        // Cloudflare Content Signals — declared on every response.
        source: "/:path*",
        headers: [
          {
            key: "Content-Signal",
            value: "search=yes, ai-train=no, ai-input=yes",
          },
        ],
      },
      {
        source: "/",
        headers: [{ key: "Link", value: AGENT_LINK_HEADER }],
      },
      {
        source: "/welcome",
        headers: [{ key: "Link", value: AGENT_LINK_HEADER }],
      },
      {
        // Public brand assets ship with fixed (unhashed) filenames, so give
        // them a long immutable cache lifetime instead of Next's default
        // max-age=0.
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/llms.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  async redirects() {
    return LEGACY_CALCULATOR_PAGES.map((source) => ({
      source,
      destination: "/welcome#calc",
      permanent: true,
    }));
  },
  async rewrites() {
    // Content negotiation: when an agent explicitly asks for Markdown, hand it
    // the low-token `/md/welcome` rendering instead of the full HTML page.
    return {
      beforeFiles: [
        {
          source: "/welcome",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/welcome",
        },
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/welcome",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    // Next defaults the optimizer cache to 60s, which Lighthouse flags as an
    // inefficient cache lifetime. Images here are content-stable, so cache the
    // optimized output for a year and serve AVIF where supported.
    minimumCacheTTL: 31536000,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
        port: "",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default withPWA(nextConfig);
