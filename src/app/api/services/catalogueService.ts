import { ApiError } from "../middleware/errorHandler";
import { AnnouncementService } from "./announcementService";
import { ReviewService } from "./reviewService";
import { SiteService, type ProductSort, type SiteProductDoc } from "./siteService";
import { SiteSettingsService } from "./siteSettingsService";

const SORTS: ProductSort[] = ["menu_order", "popularity", "rating", "date", "price", "price-desc"];
const MAX_PER_PAGE = 50;

/** Absolute address for a site path, so the app can load pictures and open pages without knowing the site's address. */
function absolute(url: string | undefined): string {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://tnsf.co.in").replace(/\/+$/, "");
  return url.startsWith("/") ? site + url : `${site}/${url}`;
}

/** Lowest price a buyer can pay (paise): the cheapest in-stock option of a product with options, else its price. */
function fromPrice(p: SiteProductDoc): number {
  const prices = (p.variations ?? []).filter((v) => v.inStock).map((v) => v.price);
  return prices.length ? Math.min(...prices) : p.price;
}

/** On sale when WooCommerce's regular price is above the price paid (products with options price each option, so never). */
function offer(p: SiteProductDoc): { onSale: boolean; discountPercent: number } {
  const regular = p.regularPrice ?? 0;
  const hasOptions = p.type === "variable" && (p.variations ?? []).length > 0;
  if (hasOptions || !(p.price > 0) || !(regular > p.price)) return { onSale: false, discountPercent: 0 };
  return { onSale: true, discountPercent: Math.round(((regular - p.price) / regular) * 100) };
}

/** What a product list needs. Money is in paise. */
const summary = (p: SiteProductDoc) => ({
  slug: p.slug,
  name: p.name,
  type: p.type,
  hasOptions: p.type === "variable" && (p.variations ?? []).length > 0,
  price: fromPrice(p),
  regularPrice: p.regularPrice ?? p.price,
  ...offer(p),
  inStock: p.inStock,
  image: absolute(p.images?.[0]?.src),
  categories: p.categories ?? [],
  url: absolute(`/product/${p.slug}/`),
  // Subscriptions (price 0): the 1-year and 10-year prices, in paise; null for other products.
  isSubscription: typeof p.oneYearPrice === "number",
  oneYearPrice: p.oneYearPrice ?? null,
  oneYearRegularPrice: p.oneYearRegularPrice ?? null,
  tenYearPrice: p.tenYearPrice ?? null,
  tenYearRegularPrice: p.tenYearRegularPrice ?? null,
});

const int = (v: string | null, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

/** Read-only catalogue and home content for the website and the mobile app (absolute URLs). Everything here is public. */
export class CatalogueService {
  /** Products, paged and filtered like the shop page. */
  static async products(params: URLSearchParams) {
    const sort = params.get("sort") as ProductSort | null;
    if (sort && !SORTS.includes(sort)) throw new ApiError(`sort must be one of: ${SORTS.join(", ")}`, 400);
    const minPrice = params.get("minPrice"), maxPrice = params.get("maxPrice");
    const result = await SiteService.listProducts({
      q: (params.get("q") ?? "").trim().slice(0, 80) || undefined,
      category: (params.get("category") ?? "").trim().slice(0, 100) || undefined,
      sort: sort ?? undefined,
      page: int(params.get("page"), 1, 1000, 1),
      perPage: int(params.get("perPage"), 1, MAX_PER_PAGE, 12),
      minPrice: minPrice ? int(minPrice, 0, 1_000_000, 0) : undefined,
      maxPrice: maxPrice ? int(maxPrice, 0, 1_000_000, 1_000_000) : undefined,
    });
    return { items: result.items.map(summary), total: result.total, page: result.page, perPage: result.perPage, pages: result.pages, priceRange: result.priceRange };
  }

  /** One product with its options (variations), description and approved reviews. */
  static async product(slug: string) {
    const p = slug.length <= 200 ? await SiteService.getProduct(slug) : null;
    if (!p) throw new ApiError("Product not found", 404);
    const reviews = await ReviewService.forProduct(p.wpId);
    return {
      ...summary(p),
      sku: p.sku ?? "",
      images: (p.images ?? []).map((i) => ({ src: absolute(i.src), alt: i.alt ?? "" })),
      descriptionHtml: p.descriptionHtml ?? "",
      attributes: (p.attributes ?? []).map((a) => ({ name: a.name, options: a.options.map((o) => ({ name: o.name, slug: o.slug, isDefault: Boolean(o.isDefault) })) })),
      variations: (p.variations ?? []).map((v) => ({ id: v.wpId, attributes: v.attributes, price: v.price, inStock: v.inStock })),
      reviews,
      rating: reviews.length ? Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10 : 0,
    };
  }

  /** Summaries of these products (on sale only), in the order given. */
  static async summaries(slugs: string[]) {
    return (await SiteService.getProducts(slugs)).map(summary);
  }

  static async categories() {
    const cats = await SiteService.getCategories();
    return cats.map((c) => ({ slug: c.slug, name: c.name, parent: c.parentSlug ?? null, count: c.count ?? 0 }));
  }

  /**
   * The home banner slides, the scrolling notice and the pop-up announcements showing now (newest first).
   * `announcement` is the first of them (or null), kept for app versions that show a single one.
   */
  static async home() {
    const [settings, live] = await Promise.all([SiteSettingsService.get(), AnnouncementService.live()]);
    const announcements = live.map((a) => ({ id: a.id, layout: a.layout, title: a.title, message: a.message, image: absolute(a.image), linkLabel: a.linkLabel, linkHref: a.linkHref.startsWith("/") ? absolute(a.linkHref) : a.linkHref }));
    return {
      heroSlides: settings.heroSlides.map((h) => ({ image: absolute(h.image), label: h.label, quote: h.quote })),
      notice: settings.marquee.enabled ? settings.marquee.text : "",
      announcement: announcements[0] ?? null,
      announcements,
    };
  }
}
