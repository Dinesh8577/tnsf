import mongoose, { Document, Model, Schema } from "mongoose";

export interface ISiteVariation {
  wpId: number;
  /** WordPress "menu order": the default order products are listed in. */
  menuOrder?: number;
  attributes: Record<string, string>;
  /** Minor units (paise), as WooCommerce stores them. */
  price: number;
  sku?: string;
  inStock: boolean;
}

/** Storefront catalogue item (book, magazine subscription, test). Prices are in minor units. */
export interface ISiteProduct extends Document {
  wpId: number;
  slug: string;
  name: string;
  type: "simple" | "variable";
  descriptionHtml: string;
  shortDescriptionHtml: string;
  sku?: string;
  price: number;
  regularPrice: number;
  currency: string;
  inStock: boolean;
  images: { src: string; alt?: string }[];
  /** Category slugs. */
  categories: string[];
  /** `isDefault` marks the choice WooCommerce shows selected when the product page opens. */
  attributes: { name: string; options: { name: string; slug: string; isDefault?: boolean }[] }[];
  variations: ISiteVariation[];
  isActive: boolean;
  /** Subscriptions category only (paise): sold for 1 year or 10 years; `price` is then 0. Missing on other products. */
  oneYearPrice?: number;
  oneYearRegularPrice?: number;
  tenYearPrice?: number;
  tenYearRegularPrice?: number;
  createdAt: Date;
  updatedAt: Date;
}

const VariationSchema = new Schema<ISiteVariation>(
  {
    wpId: Number,
    menuOrder: { type: Number, default: 0 },
    attributes: { type: Map, of: String },
    price: Number,
    sku: String,
    inStock: { type: Boolean, default: true },
  },
  { _id: false }
);

const SiteProductSchema = new Schema<ISiteProduct>(
  {
    wpId: { type: Number, index: true },
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["simple", "variable"], default: "simple" },
    descriptionHtml: { type: String, default: "" },
    shortDescriptionHtml: { type: String, default: "" },
    sku: String,
    price: { type: Number, default: 0 },
    regularPrice: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },
    inStock: { type: Boolean, default: true },
    images: [{ _id: false, src: String, alt: String }],
    categories: [{ type: String, index: true }],
    attributes: [{ _id: false, name: String, options: [{ _id: false, name: String, slug: String, isDefault: Boolean }] }],
    variations: [VariationSchema],
    isActive: { type: Boolean, default: true, index: true },
    oneYearPrice: Number,
    oneYearRegularPrice: Number,
    tenYearPrice: Number,
    tenYearRegularPrice: Number,
  },
  { timestamps: true }
);
SiteProductSchema.index({ name: "text" });

// A dev server keeps models between reloads; a model built from an older schema silently drops new fields (such as the
// subscription prices) on save. Rebuild it whenever this file is loaded again.
if (mongoose.models.SiteProduct) mongoose.deleteModel("SiteProduct");
const SiteProduct: Model<ISiteProduct> = mongoose.model<ISiteProduct>("SiteProduct", SiteProductSchema, "site_products");
export default SiteProduct;
