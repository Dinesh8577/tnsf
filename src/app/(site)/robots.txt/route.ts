import { SITE_URL } from "@/app/(site)/_lib/siteConfig";

// Fixed text, so it can be cached by the browser and by search engines.
export const dynamic = "force-static";

/** GET /robots.txt — what search engines may crawl: the site, not the admin, the API, the cart or the checkout. */
export function GET() {
  const body = ["User-Agent: *", "Allow: /", "Disallow: /admin/", "Disallow: /api/", "Disallow: /cart/", "Disallow: /checkout/", "", `Sitemap: ${SITE_URL}/sitemap.xml`, ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
