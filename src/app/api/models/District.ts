import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A district from the old member portal: the District List, and the dashboard's and users list's district filter. */
export interface IDistrict {
  _id: Types.ObjectId;
  tenantId?: string;
  districtName: string;
  districtCode?: string;
  stateId?: Types.ObjectId;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const DistrictSchema = new Schema<IDistrict>({
  tenantId: String,
  districtName: { type: String, required: true, trim: true },
  districtCode: { type: String, trim: true },
  stateId: Schema.Types.ObjectId,
  isActive: { type: Boolean, default: true },
  createdAt: Date,
  updatedAt: Date,
  createdBy: Schema.Types.ObjectId,
  updatedBy: Schema.Types.ObjectId,
});

// The old portal's index: an active district's name is unique in its tenant.
DistrictSchema.index({ districtName: 1, tenantId: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

const District: Model<IDistrict> = mongoose.models.District || mongoose.model<IDistrict>("District", DistrictSchema, "district");

export default District;
