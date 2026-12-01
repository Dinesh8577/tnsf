import dbConnect from "@/lib/mongoose";
import type { SiteProductDoc } from "@/types/site";
import { ApiError } from "../middleware/errorHandler";
import { Customer, type ICartLine, type ICustomer } from "../models/User";
import { CatalogueService } from "./catalogueService";
import { SiteService } from "./siteService";

const MAX_LINES = 50;
const MAX_QTY = 99;

type LineInput = { slug?: unknown; variationId?: unknown; qty?: unknown };

const slugOf = (v: unknown) => (typeof v === "string" && v.trim().length > 0 && v.trim().length <= 200 ? v.trim() : null);
const sameLine = (a: ICartLine, slug: string, variationId?: number) => a.slug === slug && (a.variationId ?? null) === (variationId ?? null);
/** The key the website uses for a line: the slug, plus `#<option id>` for a product with options. */
const keyOf = (l: ICartLine) => (l.variationId ? `${l.slug}#${l.variationId}` : l.slug);

/** "Class: 4 to 5" for the chosen option of a product with options, as the website shows it. */
function optionLabel(p: SiteProductDoc, variationId: number) {
  const v = p.variations.find((x) => x.wpId === variationId);
  return Object.entries(v?.attributes ?? {})
    .map(([k, val]) => {
      const attr = p.attributes.find((a) => a.name === k);
      const name = k.replace(/^attribute_/, "").replace(/^pa_/, "").replace(/[-_]/g, " ");
      return `${name.charAt(0).toUpperCase()}${name.slice(1)}: ${attr?.options.find((o) => o.slug === val)?.name ?? val}`;
    })
    .join(", ");
}

/** Checks a line against the catalogue: the product is on sale and, when it has options, the option exists. */
function validLine(p: SiteProductDoc | undefined, input: LineInput, qtyRequired: boolean): ICartLine {
  if (!p) throw new ApiError("Product not found", 404);
  const qty = input.qty === undefined && !qtyRequired ? 1 : Math.floor(Number(input.qty));
  if (!Number.isFinite(qty) || qty < 0 || qty > MAX_QTY) throw new ApiError(`Choose a quantity from 1 to ${MAX_QTY}.`, 400);
  const hasOptions = p.type === "variable" && p.variations.length > 0;
  if (!hasOptions) return { slug: p.slug, qty };
  const variationId = Number(input.variationId);
  if (!p.variations.some((v) => v.wpId === variationId)) throw new ApiError(`Choose options for “${p.name}”.`, 400);
  return { slug: p.slug, variationId, qty };
}

/**
 * The signed-in customer's cart, kept on the account so the website and the app show the same one. Only products,
 * options and quantities are stored; names, pictures and prices are looked up each time (and again at checkout).
 */
export class CartService {
  /** The cart with current names, prices (paise) and stock; lines whose product is gone are dropped. */
  static async view(c: ICustomer) {
    await dbConnect();
    const stored = (await Customer.findById(c._id).select("cart").lean())?.cart ?? [];
    const products = await SiteService.getProducts([...new Set(stored.map((l) => l.slug))]);
    const summaries = await CatalogueService.summaries(products.map((p) => p.slug));
    const items = stored.flatMap((l) => {
      const p = products.find((x) => x.slug === l.slug);
      const s = summaries.find((x) => x.slug === l.slug);
      if (!p || !s) return [];
      const v = l.variationId ? p.variations.find((x) => x.wpId === l.variationId) : undefined;
      if (l.variationId && !v) return [];
      const price = v ? v.price : p.price;
      return [{
        key: keyOf(l), slug: l.slug, variationId: l.variationId ?? null, variationLabel: v ? optionLabel(p, v.wpId) : "",
        name: p.name, image: s.image, url: s.url, price, qty: l.qty, lineTotal: price * l.qty, inStock: v ? v.inStock : p.inStock,
      }];
    });
    return { items, count: items.reduce((n, i) => n + i.qty, 0), subtotal: items.filter((i) => i.inStock).reduce((n, i) => n + i.lineTotal, 0) };
  }

  /**
   * `{ slug, variationId?, qty? }` adds to the cart (the quantity goes up). `{ items: [...] }` merges a device cart after
   * sign-in: a line already in the cart keeps the larger quantity, and products no longer on sale are skipped.
   */
  static async add(c: ICustomer, input: LineInput & { items?: unknown }) {
    const merging = Array.isArray(input.items);
    const raw = (merging ? input.items : [input]) as LineInput[];
    if (raw.length > MAX_LINES) throw new ApiError(`Send at most ${MAX_LINES} lines at a time.`, 400);
    if (!merging && !slugOf(input.slug)) throw new ApiError("Choose a product to add.", 400);
    const products = await SiteService.getProducts([...new Set(raw.map((l) => slugOf(l?.slug)).filter((s): s is string => s !== null))]);

    await dbConnect();
    const cart = (await Customer.findById(c._id).select("cart").lean())?.cart ?? [];
    for (const item of raw) {
      let line: ICartLine;
      try {
        line = validLine(products.find((p) => p.slug === slugOf(item?.slug)), item ?? {}, false);
      } catch (e) {
        if (merging) continue; // a device cart may hold products taken off sale since
        throw e;
      }
      if (line.qty < 1) continue;
      const existing = cart.find((l) => sameLine(l, line.slug, line.variationId));
      if (existing) existing.qty = Math.min(MAX_QTY, merging ? Math.max(existing.qty, line.qty) : existing.qty + line.qty);
      else cart.push(line);
    }
    if (cart.length > MAX_LINES) throw new ApiError(`Your cart can hold up to ${MAX_LINES} different products.`, 400);
    await Customer.updateOne({ _id: c._id }, { $set: { cart } });
    return this.view(c);
  }

  /** Sets a line's quantity; 0 removes it. */
  static async setQty(c: ICustomer, input: LineInput) {
    const slug = slugOf(input.slug);
    if (!slug) throw new ApiError("Choose a product.", 400);
    if (input.qty === undefined) throw new ApiError("Choose a quantity.", 400);
    const [p] = await SiteService.getProducts([slug]);
    const line = validLine(p, input, true);
    await dbConnect();
    const cart = (await Customer.findById(c._id).select("cart").lean())?.cart ?? [];
    const existing = cart.find((l) => sameLine(l, line.slug, line.variationId));
    if (!existing) throw new ApiError("That product is not in your cart.", 404);
    existing.qty = line.qty;
    await Customer.updateOne({ _id: c._id }, { $set: { cart: cart.filter((l) => l.qty > 0) } });
    return this.view(c);
  }

  /** Removes a product: one option (`variationId`) or, without it, every line of that product. Removing a missing one is fine. */
  static async remove(c: ICustomer, slugInput: unknown, variationInput?: string | null) {
    const slug = slugOf(slugInput);
    if (!slug) throw new ApiError("Choose a product to remove.", 400);
    const variationId = variationInput ? Number(variationInput) : undefined;
    if (variationInput && !Number.isInteger(variationId)) throw new ApiError("variationId must be a number.", 400);
    await dbConnect();
    await Customer.updateOne({ _id: c._id }, { $pull: { cart: variationId ? { slug, variationId } : { slug } } });
    return this.view(c);
  }

  /** Empties the cart (after a paid order, or when the customer asks). */
  static async clear(c: ICustomer) {
    await dbConnect();
    await Customer.updateOne({ _id: c._id }, { $set: { cart: [] } });
    return this.view(c);
  }
}
