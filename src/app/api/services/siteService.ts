/* eslint-disable @typescript-eslint/no-explicit-any */
import dbConnect from "@/lib/mongoose";
import SitePage from "../models/SitePage";
import SiteProduct from "../models/SiteProduct";
import SiteCategory from "../models/SiteCategory";

import type { SiteCategoryDoc, SitePageDoc, SiteProductDoc } from "@/types/site";

export type { SiteCategoryDoc, SitePageDoc, SiteProductDoc };

const plain = <T>(doc: unknown): T => JSON.parse(JSON.stringify(doc));
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const MAGAZINE_CATEGORIES = ["thulir", "jantar-mantar", "vignana-siragu", "arivu-thenral", "kuzhanthaikal-thulir"];
export const PUBLICATION_CATEGORIES = ["astronomy", "science", "education", "history", "kids-story"];
export const PAGE_SIZE = 12;

export type ProductSort = "menu_order" | "popularity" | "rating" | "date" | "price" | "price-desc";

/**
 * Read side of the public website. Called both from route handlers and directly from Server Components
 * (a direct call also bypasses Next's fetch cache, so edits show immediately).
 */
export class SiteService {
  static async getPage(slug: string, type: "page" | "post" = "page", opts: { includeDraft?: boolean } = {}): Promise<SitePageDoc | null> {
    await dbConnect();
    const doc = await SitePage.findOne({ type, slug, ...(opts.includeDraft ? {} : { status: "published" }) }).lean();
    return doc ? plain<SitePageDoc>(doc) : null;
  }

  /** A page by its WordPress id regardless of status (the front page is stored as a draft duplicate under another slug). */
  static async getPageByWpId(wpId: number): Promise<SitePageDoc | null> {
    await dbConnect();
    const doc = await SitePage.findOne({ type: "page", wpId }).lean();
    return doc ? plain<SitePageDoc>(doc) : null;
  }

  /** `limit` random products, optionally limited to some categories (what the site's "best selling" / "best books" widgets show). */
  static async randomProducts(opts: { categories?: string[]; limit: number }): Promise<SiteProductDoc[]> {
    await dbConnect();
    const match: Record<string, unknown> = { isActive: true };
    if (opts.categories?.length) match.categories = { $in: opts.categories };
    return plain(await SiteProduct.aggregate([{ $match: match }, { $sample: { size: opts.limit } }]));
  }

  static async listPublishedSlugs(): Promise<{ slug: string; type: string; modifiedAt?: string }[]> {
    await dbConnect();
    return plain(await SitePage.find({ status: "published" }).select("slug type modifiedAt").lean());
  }

  static async getCategories(): Promise<SiteCategoryDoc[]> {
    await dbConnect();
    return plain(await SiteCategory.find().sort({ name: 1 }).lean());
  }

  static async getCategory(slug: string): Promise<SiteCategoryDoc | null> {
    await dbConnect();
    const doc = await SiteCategory.findOne({ slug }).lean();
    return doc ? plain(doc) : null;
  }

  static async getProduct(slug: string): Promise<SiteProductDoc | null> {
    await dbConnect();
    const doc = await SiteProduct.findOne({ slug, isActive: true }).lean();
    return doc ? plain(doc) : null;
  }

  /** Products on sale with these slugs, in the order given (missing or hidden ones are left out). */
  static async getProducts(slugs: string[]): Promise<SiteProductDoc[]> {
    if (!slugs.length) return [];
    await dbConnect();
    const docs = plain<SiteProductDoc[]>(await SiteProduct.find({ slug: { $in: slugs }, isActive: true }).lean());
    return slugs.map((s) => docs.find((d) => d.slug === s)).filter((d): d is SiteProductDoc => Boolean(d));
  }

  static async listProducts(opts: { q?: string; category?: string; page?: number; perPage?: number; sort?: ProductSort; minPrice?: number; maxPrice?: number } = {}) {
    await dbConnect();
    const { q, category, page = 1, perPage = PAGE_SIZE, sort = "menu_order", minPrice, maxPrice } = opts;
    const filter: Record<string, unknown> = { isActive: true };
    if (q) filter.name = { $regex: escapeRegex(q), $options: "i" };
    if (category) filter.categories = category;
    // Price range of everything in the category / search (drives the "Filter by price" widget), before the filter applies.
    const bounds = await SiteProduct.aggregate([{ $match: filter }, { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }]);
    if (minPrice !== undefined || maxPrice !== undefined) filter.price = { ...(minPrice !== undefined ? { $gte: minPrice * 100 } : {}), ...(maxPrice !== undefined ? { $lte: maxPrice * 100 } : {}) };
    const order: Record<string, 1 | -1> =
      sort === "price" ? { price: 1, wpId: -1 } : sort === "price-desc" ? { price: -1, wpId: -1 } : sort === "date" ? { wpId: -1 } : { menuOrder: 1, name: 1 };
    const [items, total] = await Promise.all([
      SiteProduct.find(filter as any).collation({ locale: "en", strength: 2 }).sort(order).skip((page - 1) * perPage).limit(perPage).lean(),
      SiteProduct.countDocuments(filter as any),
    ]);
    return {
      items: plain<SiteProductDoc[]>(items), total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)),
      priceRange: { min: Math.floor((bounds[0]?.min ?? 0) / 100), max: Math.ceil((bounds[0]?.max ?? 0) / 100) },
    };
  }

  static async productsInCategories(slugs: string[], limit = 20): Promise<SiteProductDoc[]> {
    await dbConnect();
    return plain(await SiteProduct.find({ isActive: true, categories: { $in: slugs } }).sort({ wpId: -1 }).limit(limit).lean());
  }

  static async latestBooks(excludeCategories: string[], limit = 8): Promise<SiteProductDoc[]> {
    await dbConnect();
    return plain(
      await SiteProduct.find({ isActive: true, categories: { $nin: [...excludeCategories, "membership", "thulir-talent-test"] } })
        .sort({ wpId: -1 })
        .limit(limit)
        .lean()
    );
  }

  static async latestPosts(limit = 3): Promise<SitePageDoc[]> {
    await dbConnect();
    return plain(await SitePage.find({ type: "post", status: "published" }).sort({ wpId: -1 }).limit(limit).lean());
  }

  /** Slugs for the sitemap. */
  static async sitemapEntries() {
    await dbConnect();
    const [pages, products, categories] = await Promise.all([
      SitePage.find({ status: "published", type: "page" }).select("slug modifiedAt").lean(),
      SiteProduct.find({ isActive: true }).select("slug updatedAt").lean(),
      SiteCategory.find().select("slug").lean(),
    ]);
    return plain<{ pages: { slug: string; modifiedAt?: string }[]; products: { slug: string; updatedAt?: string }[]; categories: { slug: string }[] }>({
      pages,
      products,
      categories,
    });
  }
}
