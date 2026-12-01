import mongoose, { Document, Model, Schema } from "mongoose";

export type SitePageStatus = "published" | "draft";

/** Public-website CMS content (pages and announcement posts) migrated from WordPress. */
export interface ISitePage extends Document {
  wpId?: number;
  type: "page" | "post";
  /** Decoded slug, no slashes (WordPress pages were flat: /aboutus/). */
  slug: string;
  title: string;
  /** A line under the title on simple (form-edited) pages; empty for none. */
  subtitle?: string;
  /** Sanitised HTML (see utils/cleanContent.ts). */
  html: string;
  excerpt: string;
  group: string;
  status: SitePageStatus;
  seo?: { title?: string; description?: string };
  legacyUrl?: string;
  /** Page template and the Elementor layout JSON the page is rendered from (see components/elementor). */
  template?: string;
  elementor?: unknown[];
  modifiedAt?: Date;
  revisions?: { at: Date; by?: string; title?: string; subtitle?: string; html?: string; template?: string; elementor?: unknown }[];
  createdAt: Date;
  updatedAt: Date;
}

const SitePageSchema = new Schema<ISitePage>(
  {
    wpId: { type: Number, index: true },
    type: { type: String, enum: ["page", "post"], default: "page", index: true },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    html: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    group: { type: String, default: "misc", index: true },
    status: { type: String, enum: ["published", "draft"], default: "draft", index: true },
    seo: { title: String, description: String },
    legacyUrl: String,
    template: String,
    elementor: { type: [Schema.Types.Mixed], default: undefined },
    modifiedAt: Date,
    /** Earlier versions saved from the website editor (newest first, at most 10) so a change can be undone. */
    revisions: { type: [new Schema({ at: Date, by: String, title: String, subtitle: String, html: String, template: String, elementor: Schema.Types.Mixed }, { _id: false })], select: false, default: undefined },
  },
  { timestamps: true }
);
SitePageSchema.index({ type: 1, slug: 1 }, { unique: true });

const SitePage: Model<ISitePage> = mongoose.models.SitePage || mongoose.model<ISitePage>("SitePage", SitePageSchema, "site_pages");
export default SitePage;
