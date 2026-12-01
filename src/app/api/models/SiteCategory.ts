import mongoose, { Document, Model, Schema } from "mongoose";

export interface ISiteCategory extends Document {
  wpId?: number;
  slug: string;
  name: string;
  parentSlug?: string;
  count: number;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SiteCategorySchema = new Schema<ISiteCategory>(
  {
    wpId: Number,
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    parentSlug: String,
    count: { type: Number, default: 0 },
    image: String,
  },
  { timestamps: true }
);

const SiteCategory: Model<ISiteCategory> =
  mongoose.models.SiteCategory || mongoose.model<ISiteCategory>("SiteCategory", SiteCategorySchema, "site_categories");
export default SiteCategory;
