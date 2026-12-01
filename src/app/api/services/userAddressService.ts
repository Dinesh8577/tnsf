import { isValidObjectId, type Types } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import type { IAddress } from "../models/User";
import UserAddress, { type IUserAddress } from "../models/UserAddress";

/** At most this many saved shipping addresses per customer. */
const MAX_ADDRESSES = 20;
const FIELDS = ["firstName", "lastName", "company", "address1", "address2", "city", "state", "postcode"] as const;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** What the website and the app see of a saved address. */
export type SavedAddress = {
  id: string; firstName: string; lastName: string; company: string; address1: string; address2: string;
  city: string; state: string; postcode: string; country: string; isDefault: boolean;
};

const toSaved = (a: IUserAddress): SavedAddress => ({
  id: String(a._id), firstName: a.firstName, lastName: a.lastName ?? "", company: a.company ?? "", address1: a.address1,
  address2: a.address2 ?? "", city: a.city, state: a.state, postcode: a.postcode, country: a.country || "IN", isDefault: Boolean(a.isDefault),
});

/** Validates a shipping address (the country is always India). Same rules as checkout and the billing address. */
export function cleanShippingAddress(input: Record<string, unknown>) {
  const a = {
    firstName: str(input.firstName, 60), lastName: str(input.lastName, 60), company: str(input.company, 100),
    address1: str(input.address1, 150), address2: str(input.address2, 150), city: str(input.city, 80),
    state: str(input.state, 80), postcode: str(input.postcode, 12), country: "IN",
  };
  if (!a.firstName) throw new ApiError("First name is required.", 400);
  if (!a.address1 || !a.city || !a.state) throw new ApiError("Street address, town / city and state are required.", 400);
  if (!/^[0-9A-Za-z\s-]{4,12}$/.test(a.postcode)) throw new ApiError("Please enter a valid PIN code.", 400);
  return a;
}

/** Two addresses are the same place when every field matches, ignoring case and spacing. */
const keyOf = (a: Partial<Record<(typeof FIELDS)[number], unknown>>) => FIELDS.map((f) => String(a[f] ?? "").trim().replace(/\s+/g, " ").toLowerCase()).join("|");

type Owner = { _id: Types.ObjectId; billing?: IAddress };

/** Every address of a customer: the billing address (one) and the saved shipping addresses (the default first). */
export type AddressBook = { billing: IAddress; shipping: SavedAddress[] };

/** A customer's shipping addresses (My account → Addresses, checkout, the mobile app). */
export class UserAddressService {
  /** The customer's billing address and saved shipping addresses: what every address endpoint answers. */
  static async book(owner: Owner): Promise<AddressBook> {
    return { billing: owner.billing ?? {}, shipping: await this.list(owner) };
  }

  /** Saved shipping addresses, the default first, then the newest. */
  static async list(owner: Owner): Promise<SavedAddress[]> {
    await dbConnect();
    const rows = await UserAddress.find({ userId: owner._id, isDeleted: false }).sort({ isDefault: -1, createdAt: -1 }).lean<IUserAddress[]>();
    return rows.map(toSaved);
  }

  /** One of the customer's own saved addresses, or a 404 (someone else's address is reported as missing, never shown). */
  private static async own(owner: Owner, id: unknown): Promise<IUserAddress> {
    if (typeof id !== "string" || !isValidObjectId(id)) throw new ApiError("Address not found.", 404);
    await dbConnect();
    const a = await UserAddress.findOne({ _id: id, userId: owner._id, isDeleted: false });
    if (!a) throw new ApiError("Address not found.", 404);
    return a;
  }

  private static async makeDefault(owner: Owner, id: Types.ObjectId): Promise<void> {
    await UserAddress.updateMany({ userId: owner._id, _id: { $ne: id }, isDefault: true }, { $set: { isDefault: false } });
    await UserAddress.updateOne({ _id: id }, { $set: { isDefault: true } });
  }

  /** Adds an address. The first one is the default; `isDefault: true` makes a later one the default. */
  static async create(owner: Owner, input: Record<string, unknown>): Promise<AddressBook> {
    const data = cleanShippingAddress(input);
    await dbConnect();
    const count = await UserAddress.countDocuments({ userId: owner._id, isDeleted: false });
    if (count >= MAX_ADDRESSES) throw new ApiError(`You can save up to ${MAX_ADDRESSES} addresses. Delete one you no longer use first.`, 409);
    const a = await UserAddress.create({ ...data, userId: owner._id, isDefault: false });
    if (count === 0 || input.isDefault === true) await this.makeDefault(owner, a._id);
    return this.book(owner);
  }

  /** Changes an address; `isDefault: true` also makes it the default. */
  static async update(owner: Owner, id: unknown, input: Record<string, unknown>): Promise<AddressBook> {
    const a = await this.own(owner, id);
    const data = cleanShippingAddress(input);
    await UserAddress.updateOne({ _id: a._id }, { $set: data });
    if (input.isDefault === true) await this.makeDefault(owner, a._id);
    return this.book(owner);
  }

  /** Hides an address (orders that shipped to it keep pointing at it). If it was the default, the newest one left takes over. */
  static async remove(owner: Owner, id: unknown): Promise<AddressBook> {
    const a = await this.own(owner, id);
    await UserAddress.updateOne({ _id: a._id }, { $set: { isDeleted: true, isDefault: false } });
    if (a.isDefault) {
      const next = await UserAddress.findOne({ userId: owner._id, isDeleted: false }).sort({ createdAt: -1 }).select("_id").lean<{ _id: Types.ObjectId }>();
      if (next) await this.makeDefault(owner, next._id);
    }
    return this.book(owner);
  }

  /** The saved address an order ships to, chosen by id at checkout. Must be the customer's own. */
  static async forCheckout(owner: Owner, id: unknown): Promise<{ id: Types.ObjectId; address: IAddress }> {
    const a = await this.own(owner, id);
    return { id: a._id, address: toSaved(a) };
  }

  /**
   * Saves the address a signed-in customer typed at checkout, unless the same place is already saved (then that one is
   * used). The first saved address becomes the default.
   */
  static async saveFromCheckout(owner: Owner, address: IAddress): Promise<Types.ObjectId> {
    await dbConnect();
    const saved = await UserAddress.find({ userId: owner._id, isDeleted: false }).lean<IUserAddress[]>();
    const same = saved.find((s) => keyOf(s) === keyOf(address));
    if (same) return same._id;
    if (saved.length >= MAX_ADDRESSES) throw new ApiError(`You have ${MAX_ADDRESSES} saved addresses. Choose one of them, or delete one in My account → Addresses first.`, 409);
    const data = cleanShippingAddress(address as Record<string, unknown>);
    const a = await UserAddress.create({ ...data, userId: owner._id, isDefault: saved.length === 0 });
    return a._id;
  }
}
