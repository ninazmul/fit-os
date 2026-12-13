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

/** @type {import("next").NextConfig} */
const nextConfig = {
  turbopack: {},
  async redirects() {
    return LEGACY_CALCULATOR_PAGES.map((source) => ({
      source,
      destination: "/welcome#calc",
      permanent: true,
    }));
  },
  images: {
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
