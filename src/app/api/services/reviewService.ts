import { isValidObjectId } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import SiteProduct from "../models/SiteProduct";
import SiteReview, { type ISiteReview, type ReviewStatus } from "../models/SiteReview";
import type { ICustomer } from "../models/User";

/** A review as visitors see it (no e-mail address). */
export type PublicReview = { id: string; rating: number; text: string; authorName: string; date: string };
/** A review as the editor sees it. */
export type AdminReview = PublicReview & { authorEmail: string; status: ReviewStatus; productWpId: number; productName: string; productSlug: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PER_PAGE = 30;
const MAX_PER_PRODUCT_PAGE = 200;

// Control characters are dropped; newlines stay so paragraphs survive.
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");

const toPublic = (r: Pick<ISiteReview, "rating" | "text" | "authorName" | "createdAt"> & { _id: unknown }): PublicReview => ({
  id: String(r._id),
  rating: r.rating,
  text: r.text,
  authorName: r.authorName,
  date: new Date(r.createdAt).toISOString(),
});

export class ReviewService {
  /**
   * Saves a visitor's review of a product for an editor to approve. A signed-in customer reviews under their account's
   * name and e-mail; anyone else gives both.
   */
  static async submit(input: Record<string, unknown>, customer: ICustomer | null): Promise<void> {
    const slug = text(input.product, 200);
    const rating = Number(input.rating);
    const body = text(input.comment, 3000);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError("Please select a rating.", 400);
    if (!body) throw new ApiError("Please type your review.", 400);
    const authorName = customer ? customer.displayName || [customer.firstName, customer.lastName].filter(Boolean).join(" ") || customer.login : text(input.author, 80);
    const authorEmail = customer ? customer.email : text(input.email, 120).toLowerCase();
    if (!authorName) throw new ApiError("Please enter your name.", 400);
    if (!EMAIL_RE.test(authorEmail)) throw new ApiError("Please enter a valid email address.", 400);

    await dbConnect();
    const product = slug ? await SiteProduct.findOne({ slug, isActive: true }).select("wpId name").lean() : null;
    if (!product) throw new ApiError("This product could not be found.", 404);
    // The same person may not post the same text twice (double clicks, resubmitted forms).
    if (await SiteReview.exists({ productWpId: product.wpId, authorEmail, text: body })) throw new ApiError("Duplicate review detected; it looks as though you've already said that!", 409);
    await SiteReview.create({ productWpId: product.wpId, productName: product.name, rating, text: body, authorName, authorEmail, customerId: customer ? String(customer._id) : undefined });
  }

  /** Approved reviews of a product, oldest first (the Reviews tab). Empty when the database cannot be reached. */
  static async forProduct(productWpId: number): Promise<PublicReview[]> {
    try {
      await dbConnect();
      const rows = await SiteReview.find({ productWpId, status: "approved" }).sort({ createdAt: 1 }).limit(MAX_PER_PRODUCT_PAGE).lean();
      return rows.map(toPublic);
    } catch {
      return [];
    }
  }

  /** Editor list, newest first, optionally only pending or only approved. */
  static async list(opts: { status?: string; page?: number }) {
    await dbConnect();
    const filter = opts.status === "pending" || opts.status === "approved" ? { status: opts.status } : {};
    const page = Math.max(1, Math.min(1000, Math.floor(opts.page ?? 1)));
    const [rows, total, pending] = await Promise.all([
      SiteReview.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
      SiteReview.countDocuments(filter),
      SiteReview.countDocuments({ status: "pending" }),
    ]);
    const slugs = new Map(
      (await SiteProduct.find({ wpId: { $in: [...new Set(rows.map((r) => r.productWpId))] } }).select("wpId slug").lean()).map((p) => [p.wpId, p.slug])
    );
    const items: AdminReview[] = rows.map((r) => ({ ...toPublic(r), authorEmail: r.authorEmail, status: r.status, productWpId: r.productWpId, productName: r.productName, productSlug: slugs.get(r.productWpId) ?? "" }));
    return { items, total, pending, page, perPage: PER_PAGE };
  }

  static async setStatus(id: string, status: unknown): Promise<void> {
    if (status !== "pending" && status !== "approved") throw new ApiError("Status must be pending or approved.", 400);
    if (!isValidObjectId(id)) throw new ApiError("Review not found", 404);
    await dbConnect();
    const r = await SiteReview.updateOne({ _id: id }, { $set: { status } });
    if (!r.matchedCount) throw new ApiError("Review not found", 404);
  }

  static async remove(id: string): Promise<void> {
    if (!isValidObjectId(id)) throw new ApiError("Review not found", 404);
    await dbConnect();
    const r = await SiteReview.deleteOne({ _id: id });
    if (!r.deletedCount) throw new ApiError("Review not found", 404);
  }
}
