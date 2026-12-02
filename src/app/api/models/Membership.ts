import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A TNSF membership from the old member portal. `district` is the district's name. */
export interface IMembership {
  _id: Types.ObjectId;
  tenantId?: string;
  uniqueId?: string;
  name?: string;
  mobileNumber?: string;
  district?: string;
  city?: string;
  age?: number;
  occupation?: string;
  workLocation?: string;
  residentialAddress?: string;
  pinCode?: string;
  guardianName?: string;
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
  name: String,
  mobileNumber: String,
  district: String,
  city: String,
  age: Number,
  occupation: String,
  workLocation: String,
  residentialAddress: String,
  pinCode: String,
  guardianName: String,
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

const Membership: Model<IMembership> =
  mongoose.models.Membership || mongoose.model<IMembership>("Membership", MembershipSchema, "membership");

export default Membership;
