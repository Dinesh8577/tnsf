import type { Types } from "mongoose";
import crypto from "node:crypto";
import RazorPay from "razorpay";
import dbConnect from "@/lib/mongoose";
import SiteOrder, { type ISiteOrderItem } from "../models/SiteOrder";
import SiteProduct from "../models/SiteProduct";
import { ApiError } from "../middleware/errorHandler";
import logger from "../utils/logger";
import { sendOrderEmails } from "./emailService";
import { cleanShippingAddress, UserAddressService } from "./userAddressService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** New orders are numbered above every WordPress order id so the two never collide. */
const FIRST_NEW_ORDER = 10_000_000;

export type CartInput = { slug?: unknown; variationId?: unknown; qty?: unknown };
export type BillingInput = Record<string, unknown>;

let client: RazorPay | undefined;
const razorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new ApiError("Online payment is not configured yet", 503);
  return (client ??= new RazorPay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET }));
};

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export class ShopOrderService {
  /**
   * Prices come from the database, never from the browser: the cart only says which products, options and quantities.
   * Returns the order lines (minor units) and their total.
   */
  static async price(items: CartInput[]) {
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new ApiError("Your cart is empty", 400);
    await dbConnect();
    const lines: ISiteOrderItem[] = [];
    let total = 0;
    for (const it of items) {
      const slug = str(it.slug);
      const qty = Math.floor(Number(it.qty));
      if (!slug || !Number.isFinite(qty) || qty < 1 || qty > 99) throw new ApiError("Invalid cart item", 400);
      const p = await SiteProduct.findOne({ slug, isActive: true }).lean();
      if (!p) throw new ApiError("A product in your cart is no longer available", 409);
      let unit = p.price;
      let name = p.name;
      let variationWpId: number | undefined;
      const options: Record<string, string> = {};
      let inStock = p.inStock;
      if (p.type === "variable" && p.variations.length > 0) {
        const v = p.variations.find((x) => x.wpId === Number(it.variationId));
        if (!v) throw new ApiError(`Choose options for “${p.name}” again`, 409);
        unit = v.price;
        inStock = v.inStock;
        variationWpId = v.wpId;
        for (const [k, val] of Object.entries(v.attributes ?? {})) {
          const term = p.attributes.find((a) => a.name === k)?.options.find((o) => o.slug === val);
          options[k.replace(/^attribute_/, "").replace(/^pa_/, "").replace(/[-_]/g, " ")] = term?.name ?? String(val);
        }
      }
      if (!inStock) throw new ApiError(`“${name}” is out of stock`, 409);
      if (!(unit > 0)) throw new ApiError(`“${name}” cannot be bought online`, 409);
      const line = unit * qty;
      total += line;
      lines.push({ productWpId: p.wpId, variationWpId, name, quantity: qty, subtotal: line, total: line, options });
    }
    return { lines, total };
  }

  /**
   * Validate the buyer's details, save a pending order and open a Razorpay order for it. The order ships to a saved address
   * of the signed-in customer (`shippingAddressId`), to a new address (`shipping`), or else to the billing address. For a
   * signed-in customer the address used is always in their address book and the order points at it.
   */
  static async checkout(input: { items?: CartInput[]; billing?: BillingInput; shipping?: unknown; shippingAddressId?: unknown; note?: unknown; customer?: { _id: Types.ObjectId } }) {
    const b = input.billing ?? {};
    const billing = {
      firstName: str(b.firstName, 60), lastName: str(b.lastName, 60), company: str(b.company, 100),
      address1: str(b.address1, 150), address2: str(b.address2, 150), city: str(b.city, 80), state: str(b.state, 80),
      postcode: str(b.postcode, 12), country: str(b.country, 2) || "IN", phone: str(b.phone, 20), email: str(b.email, 120).toLowerCase(),
    };
    if (!billing.firstName) throw new ApiError("First name is required", 400);
    if (!EMAIL_RE.test(billing.email)) throw new ApiError("A valid email address is required", 400);
    if (!/^[0-9+()\-\s]{7,20}$/.test(billing.phone)) throw new ApiError("A valid phone number is required", 400);
    if (!billing.address1 || !billing.city || !billing.state) throw new ApiError("Address, town / city and state are required", 400);
    if (!/^[0-9A-Za-z\s-]{4,12}$/.test(billing.postcode)) throw new ApiError("A valid PIN code is required", 400);

    const { lines, total } = await this.price(input.items ?? []);
    const { shipping, shippingAddressId } = await this.shipTo(input, billing);
    await dbConnect();
    const last = await SiteOrder.findOne().sort({ wpId: -1 }).select("wpId").lean();
    const wpId = Math.max(last?.wpId ?? 0, FIRST_NEW_ORDER) + 1;

    const rz = await this.openPayment(total, wpId);
    await SiteOrder.create({
      wpId, number: String(wpId), status: "pending", currency: "INR", total, shippingTotal: 0, taxTotal: 0, discountTotal: 0,
      items: lines, userId: input.customer?._id, shippingAddressId, customerEmail: billing.email, billing, shipping, customerNote: str(input.note, 1000),
      payment: { method: "razorpay", methodTitle: "Razorpay", razorpayOrderId: rz.id },
    });
    return { orderNumber: String(wpId), razorpayOrderId: rz.id, amount: total, currency: "INR", key: process.env.RAZORPAY_KEY_ID as string };
  }

  /**
   * Opens the Razorpay order. Razorpay fails with a plain object ({ statusCode, error: { code, description } }) that has no
   * message, which used to surface as "Something went wrong": its reason goes to the server log, the buyer gets a calm 502.
   */
  private static async openPayment(total: number, wpId: number) {
    const gateway = razorpay();
    try {
      return await gateway.orders.create({ amount: total, currency: "INR", receipt: `WEB_${wpId}`, notes: { order: String(wpId) } });
    } catch (e) {
      const err = e as { statusCode?: number; error?: { code?: string; description?: string }; message?: string };
      logger.error(`Razorpay order for WEB_${wpId} failed: ${err.statusCode ?? ""} ${err.error?.code ?? ""} ${err.error?.description ?? err.message ?? String(e)}`);
      const authFailed = err.statusCode === 401;
      throw new ApiError(authFailed ? "Online payment is not set up correctly yet. Please try again later or contact us." : "We couldn't start the payment just now. Please try again in a moment.", 502);
    }
  }

  /** Where the order ships: the address copied onto the order, and the saved address it came from (signed-in customers). */
  private static async shipTo(input: { shipping?: unknown; shippingAddressId?: unknown; customer?: { _id: Types.ObjectId } }, billing: Record<string, string>) {
    const { customer } = input;
    if (input.shippingAddressId !== undefined && input.shippingAddressId !== null && input.shippingAddressId !== "") {
      if (!customer) throw new ApiError("Please log in to use a saved address.", 401);
      const saved = await UserAddressService.forCheckout(customer, input.shippingAddressId);
      return { shipping: saved.address, shippingAddressId: saved.id };
    }
    const typed = input.shipping && typeof input.shipping === "object" ? (input.shipping as Record<string, unknown>) : null;
    // No separate address: ship to the billing address (without its phone and e-mail), as WooCommerce does.
    const shipping = cleanShippingAddress(typed ?? billing);
    return { shipping, shippingAddressId: customer ? await UserAddressService.saveFromCheckout(customer, shipping) : undefined };
  }

  /** The browser reports a finished payment; the signature proves Razorpay (not the browser) produced it. */
  static async verify(input: { razorpay_order_id?: unknown; razorpay_payment_id?: unknown; razorpay_signature?: unknown }) {
    const orderId = str(input.razorpay_order_id), paymentId = str(input.razorpay_payment_id), signature = str(input.razorpay_signature, 200);
    if (!orderId || !paymentId || !signature || !process.env.RAZORPAY_KEY_SECRET) throw new ApiError("Invalid payment details", 400);
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
    const a = Buffer.from(expected), c = Buffer.from(signature);
    if (a.length !== c.length || !crypto.timingSafeEqual(a, c)) throw new ApiError("Payment could not be verified", 400);
    return this.markPaid(orderId, paymentId);
  }

  /**
   * Shared by the browser callback and Razorpay's webhook, which often arrive together. The status change is one atomic
   * update, so exactly one of them moves the order to "processing" and sends the order e-mails; the other only reads it.
   */
  static async markPaid(razorpayOrderId: string, paymentId: string) {
    await dbConnect();
    const paid = await SiteOrder.findOneAndUpdate(
      { "payment.razorpayOrderId": razorpayOrderId, status: { $in: ["pending", "failed"] } },
      { $set: { status: "processing", paidAt: new Date(), "payment.razorpayPaymentId": paymentId, "payment.transactionId": paymentId } },
      { new: true }
    ).lean();
    if (paid) sendOrderEmails(paid);
    const order = paid ?? (await SiteOrder.findOne({ "payment.razorpayOrderId": razorpayOrderId }).lean());
    if (!order) return null;
    return { orderNumber: order.number, status: order.status, total: order.total };
  }
}
