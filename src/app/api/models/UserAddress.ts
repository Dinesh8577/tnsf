import mongoose, { Document, Model, Schema, type Types } from "mongoose";
import CONSTANT from "../utils/const";

/**
 * A customer's saved shipping address (a customer may keep several; one is the default). Orders point at the one they
 * shipped to by `shippingAddressId` and also keep their own copy, so editing an address never rewrites an old order. A
 * deleted address is only hidden (`isDeleted`), because orders may still refer to it.
 */
export interface IUserAddress extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  firstName: string;
  lastName?: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  isDefault: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserAddressSchema = new Schema<IUserAddress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: CONSTANT.COLLECTION_USERS, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    company: { type: String, trim: true },
    address1: { type: String, required: true, trim: true },
    address2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postcode: { type: String, required: true, trim: true },
    country: { type: String, default: "IN" },
    isDefault: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);
UserAddressSchema.index({ userId: 1, isDeleted: 1 });

const UserAddress: Model<IUserAddress> =
  mongoose.models.UserAddress || mongoose.model<IUserAddress>("UserAddress", UserAddressSchema, "userAddress");
export default UserAddress;
