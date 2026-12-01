import type { MetadataRoute } from "next";
import { SiteService } from "@/app/api/services/siteService";
import { SITE_URL } from "@/app/(site)/_lib/siteConfig";

export const dynamic = "force-dynamic";

const STATIC_ROUTES = ["/", "/shop/"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages, products, categories } = await SiteService.sitemapEntries();
  const entry = (path: string, lastModified?: string) => ({ url: `${SITE_URL}${encodeURI(path)}`, lastModified: lastModified ? new Date(lastModified) : undefined });
  return [
    ...STATIC_ROUTES.map((p) => entry(p)),
    ...pages.map((p) => entry(`/${p.slug}/`, p.modifiedAt)),
    ...products.map((p) => entry(`/product/${p.slug}/`, p.updatedAt)),
    ...categories.map((c) => entry(`/product-category/${c.slug}/`)),
  ];
}
