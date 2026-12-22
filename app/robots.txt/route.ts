import { SITE_URL } from "@/lib/seo";

/**
 * robots.txt served as a plain-text route so the Cloudflare "Content Signals"
 * directive can be declared alongside the usual crawl rules.
 */
export function GET() {
  const body = [
    "User-Agent: *",
    "Content-Signal: search=yes, ai-train=no, ai-input=yes",
    "Allow: /",
    "Allow: /llms.txt",
    "Allow: /.well-known/",
    "Allow: /api/mcp",
    "Disallow: /api/",
    "Disallow: /profile",
    "Disallow: /settings",
    "Disallow: /diet",
    "Disallow: /workout",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
    },
  });
}
