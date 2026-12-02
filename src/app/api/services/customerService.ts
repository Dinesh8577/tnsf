import bcrypt from "bcryptjs";
import { isValidObjectId, type Types } from "mongoose";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { CUSTOMER_COOKIE } from "@/lib/authConfig";
import { bearerToken, isAppRequest } from "@/lib/csrf";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import Role from "../models/Role";
import SiteOrder from "../models/SiteOrder";
import { Customer, type IAddress, type ICustomer } from "../models/User";
import UserRole from "../models/UserRole";
import CONSTANT from "../utils/const";
import { sendMailToClient } from "./emailService";
import { MembershipService } from "./membershipService";
import { cleanShippingAddress } from "./userAddressService";
import { signCustomerToken, verifyCustomerToken } from "../utils/jwt";
import { verifyWordPressPassword } from "../utils/wpPassword";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIRST_NEW_ID = 10_000_000;
const COST = 12;
export const CUSTOMER_SESSION_SEC = 14 * 24 * 60 * 60;
// Compared against when no account matches, so a wrong user name and a wrong password take equally long.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", COST);

// WordPress's own lifetime for a reset link.
const RESET_KEY_TTL_MS = 24 * 60 * 60 * 1000;
const INVALID_RESET_KEY = "This key is invalid or has already been used. Please reset your password again if needed.";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// Staff e-mails may be stored with capitals; compare addresses ignoring case, as the staff sign-in does.
const ANY_CASE = { locale: "en", strength: 2 };
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
/** Customer lookup by e-mail, or by user name ignoring case (old WordPress user names keep their capitals). */
const byIdentifier = (id: string) => ({ isCustomer: true, $or: [{ email: id }, { login: new RegExp(`^${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }] });

/** Whether the user holds the CUSTOMER role (an active user-role with that role). Read from the database every time. */
async function hasCustomerRole(userId: unknown): Promise<boolean> {
  const ur = await UserRole.findOne({ userId, isActive: true }).populate({ path: "roleId", model: Role, select: "role" }).lean<{ roleId?: { role?: string } }>();
  return ur?.roleId?.role === CONSTANT.CUSTOMER_ROLE;
}

/** A customer who may use the shop: active and holding the CUSTOMER role. */
const canShop = async (c: ICustomer | null): Promise<boolean> => Boolean(c && c.isActive !== false && (await hasCustomerRole(c._id)));

/** What the browser is allowed to see about a customer. */
export const publicCustomer = (c: ICustomer) => ({
  id: String(c._id),
  email: c.email,
  login: c.login,
  displayName: c.displayName || [c.firstName, c.lastName].filter(Boolean).join(" ") || c.login,
  firstName: c.firstName ?? "",
  lastName: c.lastName ?? "",
  phone: c.phoneNumber ?? "",
  billing: c.billing ?? {},
});

export class CustomerService {
  /**
   * Gives a user the CUSTOMER role: an active user-role with no access rights, so staff permission checks always refuse it.
   * The role itself is created the first time it is needed.
   */
  static async grantCustomerRole(userId: Types.ObjectId): Promise<void> {
    await dbConnect();
    const role = await Role.findOneAndUpdate({ role: CONSTANT.CUSTOMER_ROLE }, { $setOnInsert: { role: CONSTANT.CUSTOMER_ROLE, roleName: "Customer" } }, { upsert: true, new: true }).lean<{ _id: unknown }>();
    const ur = await UserRole.findOneAndUpdate({ userId }, { $set: { roleId: role!._id, access: [], isActive: true } }, { upsert: true, new: true }).lean<{ _id: unknown }>();
    await Customer.updateOne({ _id: userId }, { $set: { userRoleId: ur!._id } });
  }

  /** Sign in with e-mail or user name. Old WordPress hashes are accepted once and replaced by a bcrypt hash. */
  static async login(identifier: unknown, password: unknown) {
    const id = str(identifier, 120).toLowerCase();
    const pw = typeof password === "string" ? password : "";
    const fail = () => new ApiError("The email address or password you entered is incorrect.", 401);
    if (!id || !pw || pw.length > 1024) throw fail();
    await dbConnect();
    const c = await Customer.findOne(byIdentifier(id)).select("+passwordHash +legacyPassword");
    if (!c || !(await canShop(c))) {
      await bcrypt.compare(pw, DUMMY_HASH);
      throw fail();
    }
    let ok = false;
    if (c.passwordHash) ok = await bcrypt.compare(pw, c.passwordHash);
    else if (c.legacyPassword?.hash) {
      ok = await verifyWordPressPassword(pw, c.legacyPassword.hash);
      if (ok) {
        // First sign-in with the old password: store a modern hash and drop the old one.
        c.passwordHash = await bcrypt.hash(pw, COST);
        c.legacyPassword = undefined;
        await c.save();
      }
    } else await bcrypt.compare(pw, DUMMY_HASH);
    if (!ok) throw fail();
    return c;
  }

  /**
   * Creates a customer account. With `membership` (the membership form, "Join TNSF as a member"), the details are checked
   * before the account is made and saved as the new customer's membership; if that fails, the account is not kept.
   */
  static async register(input: { email?: unknown; username?: unknown; password?: unknown; membership?: unknown }) {
    const email = str(input.email, 120).toLowerCase();
    const password = typeof input.password === "string" ? input.password : "";
    let login = str(input.username, 60).toLowerCase();
    if (!EMAIL_RE.test(email)) throw new ApiError("Please provide a valid email address.", 400);
    if (password.length < 8 || password.length > 128) throw new ApiError("Please use a password of at least 8 characters.", 400);
    if (!login) login = email.split("@")[0].replace(/[^a-z0-9._-]/g, "").slice(0, 40) || "customer";
    if (!/^[a-z0-9._-]{3,60}$/.test(login)) throw new ApiError("User name may contain letters, numbers, dots, dashes and underscores (3–60 characters).", 400);

    await dbConnect();
    // E-mail addresses are unique across staff and customers (one users collection).
    if (await Customer.exists({ email }).collation(ANY_CASE)) throw new ApiError("An account is already registered with your email address. Please log in.", 409);
    if (await Customer.exists({ isCustomer: true, login })) throw new ApiError("An account is already registered with that user name. Please choose another.", 409);
    const member = input.membership ? await MembershipService.clean(input.membership, null) : null;
    const last = await Customer.findOne({ isCustomer: true }).sort({ wpId: -1 }).select("wpId").lean();
    const wpId = Math.max(last?.wpId ?? 0, FIRST_NEW_ID) + 1;
    const c = await Customer.create({
      isCustomer: true, wpId, email, login, displayName: login,
      passwordHash: await bcrypt.hash(password, COST), passwordChangedAt: new Date(), registeredAt: new Date(),
    });
    await this.grantCustomerRole(c._id);
    if (member) {
      try {
        await MembershipService.create(c._id, member);
      } catch (e) {
        await UserRole.deleteOne({ userId: c._id });
        await Customer.deleteOne({ _id: c._id });
        throw e;
      }
    }
    return c;
  }

  /**
   * "Lost your password?": e-mails a single-use link to the customer account matching the user name or e-mail. The answer
   * is the same whether or not an account matched, so the form cannot be used to find out who has an account.
   */
  static async lostPassword(identifier: unknown): Promise<void> {
    const id = str(identifier, 120).toLowerCase();
    if (!id) throw new ApiError("Enter a username or email address.", 400);
    await dbConnect();
    const c = await Customer.findOne(byIdentifier(id));
    if (!c || !c.email || !(await canShop(c))) return;
    const key = randomBytes(32).toString("hex");
    c.resetKeyHash = sha256(key);
    c.resetKeyExpires = new Date(Date.now() + RESET_KEY_TTL_MS);
    await c.save();
    // The link's address comes from configuration, never from the request, so a forged Host header cannot redirect it.
    const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://tnsf.co.in").replace(/\/+$/, "");
    sendMailToClient(c.email, "Password Reset Request for TNSF", "customer-reset-password.html", {
      name: c.firstName || c.displayName || c.login,
      login: c.login,
      resetLink: `${site}/my-account/lost-password/?key=${key}&id=${String(c._id)}`,
      siteUrl: site,
    });
  }

  /** The customer a reset link belongs to, or null when the link is malformed, expired, used or replaced by a newer one. */
  private static async byResetKey(id: unknown, key: unknown) {
    if (typeof id !== "string" || !isValidObjectId(id) || typeof key !== "string" || !/^[a-f0-9]{64}$/.test(key)) return null;
    await dbConnect();
    const c = await Customer.findOne({ _id: id, isCustomer: true }).select("+resetKeyHash");
    if (!c || !(await canShop(c)) || !c.resetKeyHash || !c.resetKeyExpires || c.resetKeyExpires.getTime() < Date.now()) return null;
    return timingSafeEqual(Buffer.from(c.resetKeyHash, "hex"), Buffer.from(sha256(key), "hex")) ? c : null;
  }

  /** True when a reset link can still be used (the page shows the new-password form only then). */
  static async isResetKeyValid(id: unknown, key: unknown): Promise<boolean> {
    return Boolean(await this.byResetKey(id, key));
  }

  /** Sets a new password from a reset link. The link stops working, and every other session of the account is signed out. */
  static async resetPassword(input: { id?: unknown; key?: unknown; password?: unknown; confirm?: unknown }): Promise<void> {
    const c = await this.byResetKey(input.id, input.key);
    if (!c) throw new ApiError(INVALID_RESET_KEY, 400);
    const password = typeof input.password === "string" ? input.password : "";
    if (!password) throw new ApiError("Please enter your password.", 400);
    if (password !== input.confirm) throw new ApiError("Passwords do not match.", 400);
    if (password.length < 8 || password.length > 128) throw new ApiError("Please use a password of at least 8 characters.", 400);
    c.passwordHash = await bcrypt.hash(password, COST);
    c.legacyPassword = undefined;
    c.passwordChangedAt = new Date();
    c.resetKeyHash = undefined;
    c.resetKeyExpires = undefined;
    await c.save();
  }

  static session(c: ICustomer) {
    return signCustomerToken({ id: String(c._id), wpId: c.wpId });
  }

  /**
   * The signed-in customer of a request, or null: the cookie for the website, the bearer token for the mobile app (never
   * both, see isAppRequest). A password change signs out older sessions.
   */
  static async fromRequest(request: NextRequest): Promise<ICustomer | null> {
    const token = isAppRequest(request.headers) ? bearerToken(request.headers) : request.cookies.get(CUSTOMER_COOKIE)?.value;
    if (!token) return null;
    const s = await verifyCustomerToken(token);
    if (!s) return null;
    await dbConnect();
    if (!isValidObjectId(s.id)) return null;
    const c = await Customer.findOne({ _id: s.id, isCustomer: true });
    if (!c || !(await canShop(c))) return null;
    if (c.passwordChangedAt && Math.floor(c.passwordChangedAt.getTime() / 1000) > s.iat) return null;
    return c;
  }

  static async requireCustomer(request: NextRequest) {
    const c = await this.fromRequest(request);
    if (!c) throw new ApiError("Please log in to continue.", 401);
    return c;
  }

  static async updateDetails(c: ICustomer, input: Record<string, unknown>) {
    const firstName = str(input.firstName, 60), lastName = str(input.lastName, 60), phone = str(input.phone, 20);
    const email = str(input.email, 120).toLowerCase();
    const displayName = str(input.displayName, 60);
    if (!firstName) throw new ApiError("First name is required.", 400);
    if (!displayName) throw new ApiError("Display name is a required field.", 400);
    // WooCommerce's rule: an e-mail address may only be shown as the display name if it is the account's own.
    if (EMAIL_RE.test(displayName) && displayName.toLowerCase() !== email) throw new ApiError("Display name cannot be changed to email address due to privacy concern.", 400);
    if (!EMAIL_RE.test(email)) throw new ApiError("Please provide a valid email address.", 400);
    if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) throw new ApiError("Please provide a valid phone number.", 400);
    if (email !== c.email && (await Customer.exists({ email, _id: { $ne: c._id } }).collation(ANY_CASE))) throw new ApiError("That email address is already used by another account.", 409);

    const currentPw = typeof input.currentPassword === "string" ? input.currentPassword : "";
    const newPw = typeof input.newPassword === "string" ? input.newPassword : "";
    if (newPw || email !== c.email) {
      // Changing the password or the sign-in e-mail needs the current password again.
      const withHash = await Customer.findById(c._id).select("+passwordHash");
      if (!withHash?.passwordHash || !(await bcrypt.compare(currentPw, withHash.passwordHash))) throw new ApiError("Your current password is incorrect.", 403);
      if (newPw) {
        if (newPw.length < 8 || newPw.length > 128) throw new ApiError("Please use a new password of at least 8 characters.", 400);
        c.passwordHash = await bcrypt.hash(newPw, COST);
        c.passwordChangedAt = new Date();
      }
    }
    c.firstName = firstName;
    c.lastName = lastName;
    c.phoneNumber = phone;
    c.email = email;
    c.displayName = displayName;
    await c.save();
    return c;
  }

  /**
   * Saves the customer's billing address (My account → Addresses); checkout starts from it. Same rules as checkout; the
   * country is always India. Shipping addresses are kept separately, several per customer (UserAddressService).
   */
  static async updateBilling(c: ICustomer, input: Record<string, unknown>) {
    const a: IAddress = cleanShippingAddress(input);
    a.phone = str(input.phone, 20);
    a.email = str(input.email, 120).toLowerCase();
    if (!/^[0-9+()\-\s]{7,20}$/.test(a.phone)) throw new ApiError("Please provide a valid phone number.", 400);
    if (!EMAIL_RE.test(a.email)) throw new ApiError("Please provide a valid email address.", 400);
    c.set("billing", a);
    await c.save();
    return c;
  }

  static async orders(c: ICustomer) {
    await dbConnect();
    const rows = await SiteOrder.find({ $or: [{ userId: c._id }, { customerEmail: c.email }] }).sort({ createdAt: -1 }).limit(100).lean();
    return rows.map((o) => ({
      number: o.number,
      status: o.status,
      date: o.createdAt,
      total: o.total,
      items: (o.items ?? []).map((i) => ({ name: i.name, quantity: i.quantity, total: i.total, options: i.options })),
      paymentMethod: o.payment?.methodTitle ?? "",
      // Where it shipped: the order's own copy, and the saved address it came from (none for older or guest orders).
      shipping: o.shipping ?? {},
      shippingAddressId: o.shippingAddressId ? String(o.shippingAddressId) : null,
    }));
  }
}
