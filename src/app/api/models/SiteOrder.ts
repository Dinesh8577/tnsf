import mongoose, { Document, Model, Schema, type Types } from "mongoose";
import CONSTANT from "../utils/const";
import type { IAddress } from "./User";

export type SiteOrderStatus = "pending" | "processing" | "on-hold" | "completed" | "cancelled" | "refunded" | "failed";

export interface ISiteOrderItem {
  productWpId?: number;
  variationWpId?: number;
  name: string;
  quantity: number;
  /** Minor units (paise). */
  subtotal: number;
  total: number;
  /** Chosen options such as Class, Test Type, Test Mode. */
  options: Record<string, string>;
}

/** A WooCommerce order migrated from WordPress (and the shape new orders will use). Money is in minor units (paise). */
export interface ISiteOrder extends Document {
  wpId: number;
  number: string;
  status: SiteOrderStatus;
  currency: string;
  total: number;
  shippingTotal: number;
  taxTotal: number;
  discountTotal: number;
  items: ISiteOrderItem[];
  /** The customer (a user with the CUSTOMER role); empty for guest orders and accounts deleted on the old site. */
  userId?: Types.ObjectId;
  /** The customer's saved address the order shipped to; `shipping` keeps a copy as it was then. Empty for guests. */
  shippingAddressId?: Types.ObjectId;
  customerEmail?: string;
  billing: IAddress;
  shipping: IAddress;
  customerNote?: string;
  payment: { method?: string; methodTitle?: string; transactionId?: string; razorpayOrderId?: string; razorpayPaymentId?: string };
  createdAt: Date;
  paidAt?: Date;
  completedAt?: Date;
  modifiedAt?: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<ISiteOrderItem>(
  { productWpId: Number, variationWpId: Number, name: String, quantity: Number, subtotal: Number, total: Number, options: { type: Map, of: String } },
  { _id: false }
);
const AddressSchema = new Schema<IAddress>(
  { firstName: String, lastName: String, company: String, address1: String, address2: String, city: String, state: String, postcode: String, country: String, phone: String, email: String },
  { _id: false }
);

const SiteOrderSchema = new Schema<ISiteOrder>(
  {
    wpId: { type: Number, required: true, unique: true },
    number: { type: String, index: true },
    status: { type: String, enum: ["pending", "processing", "on-hold", "completed", "cancelled", "refunded", "failed"], index: true },
    currency: { type: String, default: "INR" },
    total: Number,
    shippingTotal: Number,
    taxTotal: Number,
    discountTotal: Number,
    items: [ItemSchema],
    userId: { type: Schema.Types.ObjectId, ref: CONSTANT.COLLECTION_USERS, index: true },
    shippingAddressId: { type: Schema.Types.ObjectId, ref: "UserAddress", index: true },
    customerEmail: { type: String, lowercase: true, trim: true, index: true },
    billing: AddressSchema,
    shipping: AddressSchema,
    customerNote: String,
    payment: { method: String, methodTitle: String, transactionId: String, razorpayOrderId: String, razorpayPaymentId: String },
    paidAt: Date,
    completedAt: Date,
    modifiedAt: Date,
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

const SiteOrder: Model<ISiteOrder> = mongoose.models.SiteOrder || mongoose.model<ISiteOrder>("SiteOrder", SiteOrderSchema, "site_orders");
export default SiteOrder;
