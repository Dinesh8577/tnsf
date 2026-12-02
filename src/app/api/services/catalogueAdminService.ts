import { isValidObjectId } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import SiteCategory from "../models/SiteCategory";
import SiteProduct, { type ISiteProduct } from "../models/SiteProduct";
import { cleanRich } from "../utils/cleanContent";

/** New products get ids above anything imported from WooCommerce (reviews, the cart and orders key products by wpId). */
const FIRST_NEW_PRODUCT = 10_000_000;
const PER_PAGE = 20;
const MAX_IMAGES = 12;
/**
 * Products in this category (Subscriptions) are sold as a 1-year or a 10-year subscription instead of at one price: they
 * are stored as a product with two options, so the product page, cart and checkout price them like any other option.
 * Matched by id. Editors cannot change or delete this category (see refuseSubscriptionCategory).
 */
const SUBSCRIPTION_CATEGORY_ID = "6b0fc958a9558e3e15221e6e";
const PLAN_ATTRIBUTE = "Subscription";
const PLANS = [
  { key: "oneYear", slug: "1-year", name: "1 Year", label: "1-year" },
  { key: "tenYear", slug: "10-years", name: "10 Years", label: "10-year" },
] as const;
type PlanKey = (typeof PLANS)[number]["key"];
type PlanPrices = Record<PlanKey, { price: number; regularPrice: number }>;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");

function slugOf(raw: unknown, what: string): string {
  const s = String(raw ?? "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}\p{M}-]/gu, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!s || s.length > 120) throw new ApiError(`Enter a ${what} address using letters, numbers and dashes.`, 400);
  return s;
}

/** Media-library paths and http(s) addresses only. */
function cleanImage(v: unknown): string {
  const s = text(v, 500);
  if (!s) return "";
  if ((s.startsWith("/") && !s.startsWith("//")) || /^https?:\/\//i.test(s)) return s;
  throw new ApiError("Pictures must come from the media library or be a web address (https://…).", 400);
}

const isBlank = (v: unknown) => v === undefined || v === null || v === "";

/** Rupees from the editor → paise as stored. */
function paise(v: unknown, label: string): number {
  if (isBlank(v)) return 0;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new ApiError(`${label} must be an amount in rupees, 0 or more.`, 400);
  return Math.round(n * 100);
}

/** Keeps each category's product count (shown on the shop's category list) in step with the active products. */
async function recount(): Promise<void> {
  const rows: { _id: string; n: number }[] = await SiteProduct.aggregate([{ $match: { isActive: true } }, { $unwind: "$categories" }, { $group: { _id: "$categories", n: { $sum: 1 } } }]);
  const counts = new Map(rows.map((r) => [r._id, r.n]));
  const cats = await SiteCategory.find().select("slug count").lean();
  const ops = cats.filter((c) => (counts.get(c.slug) ?? 0) !== (c.count ?? 0)).map((c) => ({ updateOne: { filter: { _id: c._id }, update: { $set: { count: counts.get(c.slug) ?? 0 } } } }));
  if (ops.length) await SiteCategory.bulkWrite(ops);
}

/** A selling price and a regular price (empty: the same) for one subscription period, in paise. */
function planPrice(input: Record<string, unknown>, key: PlanKey, label: string) {
  if (isBlank(input[`${key}Price`])) throw new ApiError(`Enter the ${label} price in rupees.`, 400);
  const price = paise(input[`${key}Price`], `The ${label} price`);
  const regularPrice = paise(input[`${key}RegularPrice`], `The ${label} regular price`) || price;
  if (regularPrice < price) throw new ApiError(`The ${label} regular price cannot be below its selling price.`, 400);
  return { price, regularPrice };
}

/** The two options of a subscription product. Option ids come from the product id so they stay the same on every save (carts refer to them). */
function planOptions(wpId: number, prices: PlanPrices, sku: string, inStock: boolean) {
  return {
    type: "variable" as const,
    price: prices.oneYear.price,
    regularPrice: prices.oneYear.regularPrice,
    attributes: [{ name: PLAN_ATTRIBUTE, options: PLANS.map((p, i) => ({ name: p.name, slug: p.slug, isDefault: i === 0 })) }],
    variations: PLANS.map((p, i) => ({ wpId: wpId * 10 + i + 1, menuOrder: i, attributes: { [PLAN_ATTRIBUTE]: p.slug }, ...prices[p.key], sku: sku || undefined, inStock })),
  };
}

const isPlanProduct = (p: Pick<ISiteProduct, "type" | "attributes">) => p.type === "variable" && p.attributes?.length === 1 && p.attributes[0].name === PLAN_ATTRIBUTE;

/** The Subscriptions category drives subscription pricing, so editors may not change or delete it. */
function refuseSubscriptionCategory(id: string): void {
  if (id === SUBSCRIPTION_CATEGORY_ID) throw new ApiError("The Subscriptions category is fixed: it cannot be changed or deleted.", 403);
}

/** Address of the Subscriptions category, or "" when this database has none. */
async function subscriptionSlug(): Promise<string> {
  return (await SiteCategory.findById(SUBSCRIPTION_CATEGORY_ID).select("slug").lean())?.slug ?? "";
}

export type AdminCategory = { id: string; slug: string; name: string; parentSlug: string | null; image: string; count: number; isSubscription: boolean };

const toCategory = (c: { _id: unknown; slug: string; name: string; parentSlug?: string; image?: string; count?: number }): AdminCategory => ({
  id: String(c._id), slug: c.slug, name: c.name, parentSlug: c.parentSlug || null, image: c.image ?? "", count: c.count ?? 0, isSubscription: String(c._id) === SUBSCRIPTION_CATEGORY_ID,
});

type ProductRow = Pick<ISiteProduct, "wpId" | "slug" | "name" | "type" | "sku" | "price" | "regularPrice" | "inStock" | "images" | "categories" | "isActive" | "attributes" | "variations" | "updatedAt"> & { _id: unknown };

/** Rupee prices of a subscription product's two periods, or nulls for any other product. */
function planFields(p: ProductRow) {
  const isPlan = isPlanProduct(p);
  const of = (slug: string) => (isPlan ? p.variations.find((x) => x.attributes?.[PLAN_ATTRIBUTE] === slug) : undefined);
  const one = of(PLANS[0].slug), ten = of(PLANS[1].slug);
  return {
    oneYearPrice: one ? one.price / 100 : null,
    oneYearRegularPrice: one ? (one.regularPrice ?? one.price) / 100 : null,
    tenYearPrice: ten ? ten.price / 100 : null,
    tenYearRegularPrice: ten ? (ten.regularPrice ?? ten.price) / 100 : null,
  };
}

const toRow = (p: ProductRow) => ({
  id: String(p._id),
  slug: p.slug,
  name: p.name,
  type: p.type,
  sku: p.sku ?? "",
  price: (p.price ?? 0) / 100,
  regularPrice: (p.regularPrice ?? 0) / 100,
  inStock: p.inStock !== false,
  isActive: p.isActive !== false,
  image: p.images?.[0]?.src ?? "",
  categories: p.categories ?? [],
  options: p.variations?.length ?? 0,
  isSubscription: isPlanProduct(p),
  ...planFields(p),
  updatedAt: new Date(p.updatedAt).toISOString(),
});

/** Website editor: create and change product categories and products. */
export class CatalogueAdminService {
  // ---- Categories ----

  static async categories(): Promise<AdminCategory[]> {
    await dbConnect();
    return (await SiteCategory.find().sort({ name: 1 }).collation({ locale: "en", strength: 2 }).lean()).map(toCategory);
  }

  private static async cleanCategory(input: Record<string, unknown>, selfSlug?: string) {
    const name = text(input.name, 120);
    if (!name) throw new ApiError("Give the category a name.", 400);
    const slug = slugOf(input.slug || name, "category");
    const parentSlug = text(input.parentSlug, 120) || "";
    if (parentSlug) {
      if (parentSlug === slug || parentSlug === selfSlug) throw new ApiError("A category cannot be its own parent.", 400);
      if (!(await SiteCategory.exists({ slug: parentSlug }))) throw new ApiError("The parent category was not found.", 400);
      // Refuse loops: walk up from the chosen parent and make sure this category is not above it.
      if (selfSlug) {
        let cur: string | undefined = parentSlug;
        for (let i = 0; cur && i < 20; i++) {
          if (cur === selfSlug) throw new ApiError("A category cannot sit inside one of its own sub-categories.", 400);
          cur = (await SiteCategory.findOne({ slug: cur }).select("parentSlug").lean())?.parentSlug || undefined;
        }
      }
    }
    return { name, slug, parentSlug, image: cleanImage(input.image) };
  }

  static async createCategory(input: Record<string, unknown>): Promise<AdminCategory> {
    await dbConnect();
    const data = await this.cleanCategory(input);
    if (await SiteCategory.exists({ slug: data.slug })) throw new ApiError("Another category already uses this address.", 409);
    const c = await SiteCategory.create({ ...data, parentSlug: data.parentSlug || undefined, count: 0 });
    return toCategory(c.toObject());
  }

  static async updateCategory(id: string, input: Record<string, unknown>): Promise<AdminCategory> {
    if (!isValidObjectId(id)) throw new ApiError("Category not found", 404);
    refuseSubscriptionCategory(id);
    await dbConnect();
    const cur = await SiteCategory.findById(id).lean();
    if (!cur) throw new ApiError("Category not found", 404);
    const data = await this.cleanCategory(input, cur.slug);
    if (data.slug !== cur.slug) {
      if (await SiteCategory.exists({ slug: data.slug })) throw new ApiError("Another category already uses this address.", 409);
      // Products and sub-categories refer to categories by address, so move them along.
      await SiteProduct.updateMany({ categories: cur.slug }, { $set: { "categories.$": data.slug } });
      await SiteCategory.updateMany({ parentSlug: cur.slug }, { $set: { parentSlug: data.slug } });
    }
    const c = await SiteCategory.findByIdAndUpdate(id, data.parentSlug ? { $set: data } : { $set: { name: data.name, slug: data.slug, image: data.image }, $unset: { parentSlug: 1 } }, { new: true }).lean();
    return toCategory(c!);
  }

  static async removeCategory(id: string): Promise<void> {
    if (!isValidObjectId(id)) throw new ApiError("Category not found", 404);
    refuseSubscriptionCategory(id);
    await dbConnect();
    const c = await SiteCategory.findById(id).lean();
    if (!c) throw new ApiError("Category not found", 404);
    if (await SiteCategory.exists({ parentSlug: c.slug })) throw new ApiError("This category has sub-categories. Move or delete them first.", 409);
    const used = await SiteProduct.countDocuments({ categories: c.slug });
    if (used) throw new ApiError(`${used} product${used === 1 ? " is" : "s are"} in this category. Move them to another category first.`, 409);
    await SiteCategory.deleteOne({ _id: id });
  }

  // ---- Products ----

  static async products(opts: { q?: string; category?: string; status?: string; page?: number }) {
    await dbConnect();
    const page = Math.max(1, Math.min(1000, Math.floor(opts.page ?? 1)));
    const filter: Record<string, unknown> = {};
    const q = (opts.q ?? "").trim().slice(0, 80);
    if (q) {
      const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: rx }, { sku: rx }, { slug: rx }];
    }
    if (opts.category === "__none") filter.categories = { $size: 0 };
    else if (opts.category) filter.categories = opts.category;
    if (opts.status === "active") filter.isActive = true;
    else if (opts.status === "hidden") filter.isActive = false;
    const [rows, total] = await Promise.all([
      SiteProduct.find(filter).select("wpId slug name type sku price regularPrice inStock images categories isActive attributes variations updatedAt").sort({ updatedAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
      SiteProduct.countDocuments(filter),
    ]);
    return { items: rows.map((r) => toRow(r as ProductRow)), total, page, perPage: PER_PAGE };
  }

  static async product(id: string) {
    if (!isValidObjectId(id)) throw new ApiError("Product not found", 404);
    await dbConnect();
    const p = await SiteProduct.findById(id).lean();
    if (!p) throw new ApiError("Product not found", 404);
    return { ...toRow(p as ProductRow), images: (p.images ?? []).map((i) => i.src), shortDescriptionHtml: p.shortDescriptionHtml ?? "", descriptionHtml: p.descriptionHtml ?? "" };
  }

  private static async cleanProduct(input: Record<string, unknown>) {
    const name = text(input.name, 200);
    if (!name) throw new ApiError("Give the product a name.", 400);
    const slug = slugOf(input.slug || name, "product");
    const wanted = Array.isArray(input.categories) ? [...new Set(input.categories.map((c) => text(c, 120)).filter(Boolean))] : [];
    if (!wanted.length) throw new ApiError("Choose at least one category.", 400);
    const found = (await SiteCategory.find({ slug: { $in: wanted } }).select("slug").lean()).map((c) => c.slug);
    if (found.length !== wanted.length) throw new ApiError("One of the chosen categories no longer exists. Reload and try again.", 400);
    const subSlug = await subscriptionSlug();
    // A subscription is priced per period; its single price is the 1-year one (lists and sorting use it).
    const plans: PlanPrices | null = subSlug && wanted.includes(subSlug) ? { oneYear: planPrice(input, "oneYear", PLANS[0].label), tenYear: planPrice(input, "tenYear", PLANS[1].label) } : null;
    const price = plans ? plans.oneYear.price : paise(input.price, "Price");
    const regularPrice = plans ? plans.oneYear.regularPrice : paise(input.regularPrice, "Regular price") || price;
    if (regularPrice < price) throw new ApiError("The regular price cannot be below the selling price.", 400);
    const images = (Array.isArray(input.images) ? input.images : []).slice(0, MAX_IMAGES).map(cleanImage).filter(Boolean);
    return {
      plans,
      name, slug, price, regularPrice, categories: wanted,
      sku: text(input.sku, 60),
      inStock: input.inStock !== false,
      isActive: input.isActive !== false,
      images: images.map((src) => ({ src, alt: name })),
      shortDescriptionHtml: cleanRich(typeof input.shortDescriptionHtml === "string" ? input.shortDescriptionHtml.slice(0, 5000) : ""),
      descriptionHtml: cleanRich(typeof input.descriptionHtml === "string" ? input.descriptionHtml.slice(0, 100_000) : ""),
    };
  }

  static async createProduct(input: Record<string, unknown>) {
    await dbConnect();
    const { plans, ...data } = await this.cleanProduct(input);
    if (await SiteProduct.exists({ slug: data.slug })) throw new ApiError("Another product already uses this address.", 409);
    const last = await SiteProduct.findOne().sort({ wpId: -1 }).select("wpId").lean();
    const wpId = Math.max(last?.wpId ?? 0, FIRST_NEW_PRODUCT) + 1;
    const shape = plans ? planOptions(wpId, plans, data.sku, data.inStock) : { type: "simple" as const, attributes: [], variations: [] };
    const p = await SiteProduct.create({ ...data, ...shape, wpId, currency: "INR" });
    await recount();
    return this.product(String(p._id));
  }

  static async updateProduct(id: string, input: Record<string, unknown>) {
    if (!isValidObjectId(id)) throw new ApiError("Product not found", 404);
    await dbConnect();
    const cur = await SiteProduct.findById(id).select("wpId slug type attributes").lean();
    if (!cur) throw new ApiError("Product not found", 404);
    const { plans, ...data } = await this.cleanProduct(input);
    if (data.slug !== cur.slug && (await SiteProduct.exists({ slug: data.slug }))) throw new ApiError("Another product already uses this address.", 409);
    const { price, regularPrice, ...rest } = data;
    let set: Record<string, unknown>;
    if (plans) set = { ...rest, ...planOptions(cur.wpId, plans, data.sku, data.inStock) };
    // Taken out of Subscriptions: back to one price.
    else if (isPlanProduct(cur)) set = { ...rest, price, regularPrice, type: "simple", attributes: [], variations: [] };
    // Any other product with options is priced per option (imported from WooCommerce); its options are left as they are.
    else set = cur.type === "variable" ? rest : { ...rest, price, regularPrice };
    await SiteProduct.updateOne({ _id: id }, { $set: set });
    await recount();
    return this.product(id);
  }

  static async removeProduct(id: string): Promise<void> {
    if (!isValidObjectId(id)) throw new ApiError("Product not found", 404);
    await dbConnect();
    const r = await SiteProduct.deleteOne({ _id: id });
    if (!r.deletedCount) throw new ApiError("Product not found", 404);
    await recount();
  }
}
