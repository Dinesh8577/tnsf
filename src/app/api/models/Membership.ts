import mongoose, { Schema, type Model, type Types } from "mongoose";

/**
 * A TNSF membership: from the old member portal, or sent by a website customer (My account → Membership), who is then
 * linked by `userId` (one membership per customer). `district` is the district's name.
 */
export interface IMembership {
  _id: Types.ObjectId;
  tenantId?: string;
  uniqueId?: string;
  userId?: Types.ObjectId;
  name?: string;
  mobileNumber?: string;
  district?: string;
  city?: string;
  age?: number;
  occupation?: string;
  workLocation?: string;
  residentialAddress?: string;
  state?: string;
  pinCode?: string;
  guardianName?: string;
  interestedArea?: string;
  participation?: string;
  /** "Yes" or "No", as the old portal stored it. */
  willingToJoin?: string;
  termsAcceptedAt?: Date;
  status?: string;
  isActive: boolean;
  paymentStatus?: string;
  paymentReferenceId?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  createdAt?: Date;
  updatedAt?: Date;
  updatedBy?: Types.ObjectId;
}

const MembershipSchema = new Schema<IMembership>({
  tenantId: String,
  uniqueId: String,
  userId: Schema.Types.ObjectId,
  name: String,
  mobileNumber: String,
  district: String,
  city: String,
  age: Number,
  occupation: String,
  workLocation: String,
  residentialAddress: String,
  state: String,
  pinCode: String,
  guardianName: String,
  interestedArea: String,
  participation: String,
  willingToJoin: String,
  termsAcceptedAt: Date,
  status: String,
  isActive: { type: Boolean, default: false },
  paymentStatus: String,
  paymentReferenceId: String,
  razorpayPaymentId: String,
  razorpayOrderId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: Schema.Types.ObjectId,
});
MembershipSchema.index({ tenantId: 1, district: 1, isActive: 1 });
// One membership per website customer; old-portal records have no userId.
MembershipSchema.index({ userId: 1 }, { unique: true, partialFilterExpression: { userId: { $exists: true } } });

const Membership: Model<IMembership> =
  mongoose.models.Membership || mongoose.model<IMembership>("Membership", MembershipSchema, "membership");

export default Membership;
