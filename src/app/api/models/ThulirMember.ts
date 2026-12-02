import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A Thulir (children's science club) registration from the old member portal. `district` is the district's name. */
export interface IThulirMember {
  _id: Types.ObjectId;
  tenantId?: string;
  uniqueId?: string;
  email?: string;
  district?: string;
  city?: string;
  schoolName?: string;
  schoolType?: string;
  homeLocation?: string;
  homeName?: string;
  registrationNumber?: string;
  registrationDate?: Date;
  address?: string;
  guideTeacher?: string;
  childCoordinatorName?: string;
  districtCoordinatorName?: string;
  isActive: boolean;
  paymentStatus?: string;
  paymentReferenceId?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  createdAt?: Date;
  updatedAt?: Date;
  updatedBy?: Types.ObjectId;
}

const ThulirMemberSchema = new Schema<IThulirMember>({
  tenantId: String,
  uniqueId: String,
  email: String,
  district: String,
  city: String,
  schoolName: String,
  schoolType: String,
  homeLocation: String,
  homeName: String,
  registrationNumber: String,
  registrationDate: Date,
  address: String,
  guideTeacher: String,
  childCoordinatorName: String,
  districtCoordinatorName: String,
  isActive: { type: Boolean, default: false },
  paymentStatus: String,
  paymentReferenceId: String,
  razorpayPaymentId: String,
  razorpayOrderId: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: Schema.Types.ObjectId,
});
ThulirMemberSchema.index({ tenantId: 1, district: 1, isActive: 1 });

// "thulirforms" is the name the old portal's Mongoose model gave the collection.
const ThulirMember: Model<IThulirMember> =
  mongoose.models.ThulirMember || mongoose.model<IThulirMember>("ThulirMember", ThulirMemberSchema, "thulirforms");

export default ThulirMember;
