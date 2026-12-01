import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteService, type ProductSort } from "@/app/api/services/siteService";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import ShopArchive from "@/app/(site)/_components/shop/ShopArchive";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string; orderby?: string; min_price?: string; max_price?: string }> };
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const SORTS = ["menu_order", "popularity", "rating", "date", "price", "price-desc"];
const num = (v?: string) => (v !== undefined && v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = await SiteService.getCategory(decode((await params).slug));
  return { title: cat?.name ?? "Category" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const slug = decode((await params).slug);
  const { page, orderby, min_price, max_price } = await searchParams;
  const category = await SiteService.getCategory(slug);
  if (!category) notFound();
  const sort = (SORTS.includes(orderby ?? "") ? orderby : "menu_order") as ProductSort;
  const result = await SiteService.listProducts({ category: slug, page: Math.max(1, Number(page) || 1), sort, minPrice: num(min_price), maxPrice: num(max_price) });
  return (
    <>
      <Breadcrumb items={[{ label: category.name }]} />
      <ShopArchive result={result} sort={sort} basePath={`/product-category/${slug}/`} currentCategory={slug} query={{ orderby: sort === "menu_order" ? undefined : sort, min_price, max_price }} />
    </>
  );
}
