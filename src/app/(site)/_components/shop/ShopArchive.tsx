import Link from "next/link";
import { SiteService } from "@/app/api/services/siteService";
import { thumb } from "@/app/(site)/_lib/thumb";
import type { SiteProductDoc } from "@/types/site";
import { lowestPrice, saleOf } from "@/app/(site)/_lib/formatPrice";
import { OfferPrice, Pagination, Price } from "../shared/ProductCard";
import ArchiveCartLink from "./ArchiveCartLink";
import PriceFilter from "./PriceFilter";
import WishlistButton from "./WishlistButton";
import ShopProducts from "./ShopProducts";

type Result = Awaited<ReturnType<typeof SiteService.listProducts>>;

export function Card({ p }: { p: SiteProductDoc }) {
  const href = `/product/${p.slug}/`;
  const img = p.images[0];
  const src = thumb(img?.src, "300x300");
  const variable = p.type === "variable" && p.variations.length > 0;
  const prices = variable ? p.variations.map((v) => v.price).filter((n) => n > 0) : [];
  const lo = variable && prices.length ? Math.min(...prices) : lowestPrice(p);
  const hi = variable && prices.length ? Math.max(...prices) : lo;
  const sale = saleOf(p);
  const cls = ["product", "type-product", `post-${p.wpId}`, "status-publish", p.inStock ? "instock" : "outofstock", img ? "has-post-thumbnail" : "", sale ? "sale" : "", `product-type-${p.type}`, ...p.categories.map((c) => `product_cat-${c}`)].filter(Boolean).join(" ");
  return (
    <li className={cls}>
      <div className="product-holder position-relative">
        {img && <img width={300} height={300} src={src} className="attachment-woocommerce_thumbnail size-woocommerce_thumbnail" alt={img.alt || p.name} loading="lazy" />}
        <Link href={href} className="product__link" aria-label={p.name} />
        <div className="product__action-wrap">
          <span className="plus-icon"><i className="fal fa-plus" /></span>
          <ul className="product__action2 sss">
            <li><WishlistButton product={p} price={lo} /></li>
            <li><ArchiveCartLink product={p} /></li>
          </ul>
        </div>
      </div>
      <div className="product-info">
        <div className="product__review ul_li" />
        <h2 className="product__title"><Link href={href}>{p.name}</Link></h2>
        <h4 className="product__price">
          {sale ? <OfferPrice regular={sale.regular} minor={p.price} /> : <><Price minor={lo} />{hi > lo && <> <span aria-hidden="true">–</span> <Price minor={hi} /></>}</>}
        </h4>
      </div>
    </li>
  );
}

/** Category / shop archive in the theme's WooCommerce layout: toolbar, product list and the right-hand sidebar. */
export default async function ShopArchive({ result, sort, basePath, currentCategory, query }: { result: Result; sort: string; basePath: string; currentCategory?: string; query: Record<string, string | undefined> }) {
  const [categories, posts] = await Promise.all([SiteService.getCategories(), SiteService.latestPosts(2)]);
  const { total, page, perPage, pages, priceRange } = result;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  const summary = total === 0 ? "No products were found matching your selection." : total === 1 ? "Showing the single result" : total <= perPage ? `Showing all ${total} results` : `Showing ${from}–${to} of ${total} results`;
  const href = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) p.set(k, v);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return `${basePath}${s ? `?${s}` : ""}`;
  };
  const minShown = query.min_price ? Number(query.min_price) : priceRange.min;
  const maxShown = query.max_price ? Number(query.max_price) : priceRange.max;
  const dated = (d?: string) => (d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "");

  return (
    <div className="shop-section pb-80 woocommerce woocommerce-page">
      <div className="container">
        <div className="row">
          <div className="col-xs-12">
            <div className="shop-area clearfix">
              <div className="woocommerce-content-wrap right-sidebar">
                <ShopProducts summary={summary} sort={sort}>
                  {result.items.map((p) => <Card key={p.slug} p={p} />)}
                </ShopProducts>
                <Pagination page={page} pages={pages} href={href} />
              </div>
              <div className="shop-sidebar">
                {posts.length > 0 && (
                  <div className="widget widget_recent_entries">
                    <h2 className="widget__title"><span>Recent Posts</span></h2>
                    <ul>
                      {posts.map((p) => (
                        <li key={p.slug}>
                          <Link href={`/${p.slug}/`}>{p.title}</Link>
                          <span className="post-date">{dated(p.modifiedAt)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="widget widget_search">
                  <form role="search" method="get" className="widget__search" action="/shop/">
                    <input className="form_control" placeholder="Search.." type="text" defaultValue="" name="q" aria-label="Search" />
                    <button type="submit" aria-label="Search"><i className="fas fa-search" /></button>
                  </form>
                </div>
                {posts.length > 0 && (
                  <div className="widget widget_categories">
                    <h2 className="widget__title"><span>Blog Categories</span></h2>
                    <ul>
                      <li className="cat-item"><a href="#!">Announcements<span className="cat-number">({posts.length})</span><i className="fas fa-chevron-right" /></a></li>
                    </ul>
                  </div>
                )}
                <div className="widget woocommerce widget_product_categories">
                  <h2 className="widget__title"><span>Product categories</span></h2>
                  <ul className="product-categories">
                    {categories.filter((c) => c.count > 0).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })).map((c) => (
                      <li key={c.slug} className={`cat-item${currentCategory === c.slug ? " current-cat" : ""}`}><Link href={`/product-category/${c.slug}/`}>{c.name}</Link></li>
                    ))}
                  </ul>
                </div>
                {priceRange.max > priceRange.min && (
                  <div className="widget woocommerce widget_price_filter">
                    <h2 className="widget__title"><span>Filter by price</span></h2>
                    <PriceFilter action={basePath} min={priceRange.min} max={priceRange.max} from={minShown} to={maxShown} hidden={Object.entries(query).filter((e): e is [string, string] => Boolean(e[1]) && e[0] !== "min_price" && e[0] !== "max_price" && e[0] !== "page")} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
