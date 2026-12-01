import type { Metadata } from "next";
import { SiteService, type ProductSort } from "@/app/api/services/siteService";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import ShopArchive from "@/app/(site)/_components/shop/ShopArchive";

export const metadata: Metadata = { title: "Shop" };

type SP = Promise<{ q?: string; category?: string; page?: string; orderby?: string; min_price?: string; max_price?: string }>;
const SORTS = ["menu_order", "popularity", "rating", "date", "price", "price-desc"];
const num = (v?: string) => (v !== undefined && v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);

export default async function Shop({ searchParams }: { searchParams: SP }) {
  const { q, category, page, orderby, min_price, max_price } = await searchParams;
  const sort = (SORTS.includes(orderby ?? "") ? orderby : "menu_order") as ProductSort;
  const result = await SiteService.listProducts({ q, category, page: Math.max(1, Number(page) || 1), sort, minPrice: num(min_price), maxPrice: num(max_price) });
  return (
    <>
      <Breadcrumb items={[{ label: q ? `Search results for “${q}”` : "Shop" }]} />
      <ShopArchive result={result} sort={sort} basePath="/shop/" currentCategory={category} query={{ q, category, orderby: sort === "menu_order" ? undefined : sort, min_price, max_price }} />
    </>
  );
}
