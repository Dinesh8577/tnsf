import mongoose, { Document, Model, Schema } from "mongoose";

export type ReviewStatus = "pending" | "approved";

/**
 * A product review from the product page's Reviews tab. New reviews wait for an editor to approve them (admin → Reviews);
 * only approved ones are shown. The e-mail address is kept for the editor and never published.
 */
export interface ISiteReview extends Document {
  productWpId: number;
  productName: string;
  rating: number;
  text: string;
  authorName: string;
  authorEmail: string;
  customerId?: string;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

const SiteReviewSchema = new Schema<ISiteReview>(
  {
    productWpId: { type: Number, required: true },
    productName: { type: String, default: "" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true },
    authorName: { type: String, required: true },
    authorEmail: { type: String, required: true, lowercase: true, trim: true },
    customerId: String,
    status: { type: String, enum: ["pending", "approved"], default: "pending" },
  },
  { timestamps: true }
);
// Product page: its approved reviews, oldest first. Admin: newest first, by status.
SiteReviewSchema.index({ productWpId: 1, status: 1, createdAt: 1 });
SiteReviewSchema.index({ status: 1, createdAt: -1 });

const SiteReview: Model<ISiteReview> = mongoose.models.SiteReview || mongoose.model<ISiteReview>("SiteReview", SiteReviewSchema, "site_reviews");
export default SiteReview;
