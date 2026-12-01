import type { Metadata } from "next";
import { SiteService } from "@/app/api/services/siteService";
import ElementorRenderer from "@/app/(site)/_components/elementor/ElementorRenderer";
import HomeHero from "@/app/(site)/_components/home/HomeHero";
import { ProductGrid } from "@/app/(site)/_components/shared/ProductCard";

// WordPress id of the front page; its Elementor layout is stored in site_pages (npm run import:catalog).
const HOME_PAGE_ID = 1804;

export async function generateMetadata(): Promise<Metadata> {
  const page = await SiteService.getPageByWpId(HOME_PAGE_ID).catch(() => null);
  return { title: { absolute: page?.seo?.title || "TNSF – Tamil Nadu Science Forum" }, description: page?.seo?.description || undefined, alternates: { canonical: "/" } };
}

export default async function Home() {
  const page = await SiteService.getPageByWpId(HOME_PAGE_ID).catch(() => null);
  if (page?.elementor) return <ElementorRenderer pageId={HOME_PAGE_ID} elements={page.elementor} />;

  // The WordPress layout has not been imported into this database yet (run `npm run import:site` then
  // `npm run import:catalog`): show the hero and the products rather than a 404.
  const [products, categories] = await Promise.all([
    SiteService.randomProducts({ limit: 8 }).catch(() => []),
    SiteService.getCategories().catch(() => []),
  ]);
  return (
    <>
      <HomeHero />
      <div className="container">
        <ProductGrid items={products} categories={categories} />
      </div>
    </>
  );
}
