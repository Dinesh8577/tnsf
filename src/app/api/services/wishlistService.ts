import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import { Customer, type ICustomer } from "../models/User";
import { CatalogueService } from "./catalogueService";
import { SiteService } from "./siteService";

const MAX_ITEMS = 100;
const MAX_PER_CALL = 100;

/** A product slug as sent by the website or the app: a short string, or nothing usable. */
const slugOf = (v: unknown) => (typeof v === "string" && v.trim().length > 0 && v.trim().length <= 200 ? v.trim() : null);

/**
 * The signed-in customer's wishlist, kept on the account so the website and the app show the same one. Visitors who are
 * not signed in keep theirs on the device; the website adds it to the account when they sign in.
 */
export class WishlistService {
  /** The saved products that are still on sale, oldest first. */
  static async list(c: ICustomer) {
    await dbConnect();
    const fresh = await Customer.findById(c._id).select("wishlist").lean();
    return { items: await CatalogueService.summaries(fresh?.wishlist ?? []) };
  }

  /** Saves one product (`slug`) or several (`slugs`, e.g. a device wishlist after signing in). Unknown products are skipped. */
  static async add(c: ICustomer, input: { slug?: unknown; slugs?: unknown }) {
    const raw = Array.isArray(input.slugs) ? input.slugs : [input.slug];
    if (raw.length > MAX_PER_CALL) throw new ApiError(`Send at most ${MAX_PER_CALL} products at a time.`, 400);
    const wanted = [...new Set(raw.map(slugOf).filter((s): s is string => s !== null))];
    if (!wanted.length) throw new ApiError("Choose a product to save.", 400);

    const onSale = (await SiteService.getProducts(wanted)).map((p) => p.slug);
    if (!onSale.length && !Array.isArray(input.slugs)) throw new ApiError("Product not found", 404);
    await dbConnect();
    const current = (await Customer.findById(c._id).select("wishlist").lean())?.wishlist ?? [];
    const next = [...current, ...onSale.filter((s) => !current.includes(s))];
    if (next.length > MAX_ITEMS) throw new ApiError(`Your wishlist can hold up to ${MAX_ITEMS} products. Remove some first.`, 400);
    await Customer.updateOne({ _id: c._id }, { $set: { wishlist: next } });
    return this.list(c);
  }

  /** Removes a product. Removing one that is not saved is fine. */
  static async remove(c: ICustomer, slug: unknown) {
    const s = slugOf(slug);
    if (!s) throw new ApiError("Choose a product to remove.", 400);
    await dbConnect();
    await Customer.updateOne({ _id: c._id }, { $pull: { wishlist: s } });
    return this.list(c);
  }
}
