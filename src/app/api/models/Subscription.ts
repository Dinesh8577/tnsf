import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A magazine subscription made in the old member portal; the dashboard only reads it. It belongs to a tenant through its district. */
export interface ISubscription {
  _id: Types.ObjectId;
  subUniqueId?: string;
  productId?: Types.ObjectId;
  categoryId?: Types.ObjectId;
  districtId?: Types.ObjectId;
  stateId?: Types.ObjectId;
  testType?: { online?: boolean; offline?: boolean };
  startDate?: Date;
  endDate?: Date;
  extendedDate?: Date | null;
  // The old portal stored prices as text or numbers (rupees), so both are read.
  price?: string | number;
  discountPercentage?: number;
  totalPrice?: string | number;
  autoRenewal?: boolean;
  subscriptionStatus?: string;
  status?: string;
  numberOfSubscription?: number;
  isActive: boolean;
  createdAt?: Date;
}

const SubscriptionSchema = new Schema<ISubscription>({
  subUniqueId: String,
  productId: Schema.Types.ObjectId,
  categoryId: Schema.Types.ObjectId,
  districtId: Schema.Types.ObjectId,
  stateId: Schema.Types.ObjectId,
  testType: new Schema({ online: Boolean, offline: Boolean }, { _id: false }),
  startDate: Date,
  endDate: Date,
  extendedDate: Date,
  price: Schema.Types.Mixed,
  discountPercentage: Number,
  totalPrice: Schema.Types.Mixed,
  autoRenewal: Boolean,
  subscriptionStatus: String,
  status: String,
  numberOfSubscription: Number,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});
// The dashboard's charts: by status within a district, and by end date.
SubscriptionSchema.index({ isActive: 1, districtId: 1, subscriptionStatus: 1 });
SubscriptionSchema.index({ isActive: 1, districtId: 1, endDate: 1 });

const Subscription: Model<ISubscription> =
  mongoose.models.Subscription || mongoose.model<ISubscription>("Subscription", SubscriptionSchema, "subscription");

export default Subscription;
