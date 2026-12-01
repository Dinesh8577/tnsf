import mongoose, { Document, Model, Schema } from "mongoose";

/**
 * A pop-up announcement on the public site (new; the WordPress site had none). Shown on a visitor's first page of a visit
 * and on every home-page load, while it is switched on and inside its optional date window.
 */
/** What the pop-up shows: the picture with the title, message and button; only the picture; or only the text. */
export type AnnouncementLayout = "image-text" | "image" | "text";
export const ANNOUNCEMENT_LAYOUTS: AnnouncementLayout[] = ["image-text", "image", "text"];

export interface ISiteAnnouncement extends Document {
  title: string;
  layout: AnnouncementLayout;
  message: string;
  image: string;
  linkLabel: string;
  linkHref: string;
  isActive: boolean;
  startsAt?: Date;
  endsAt?: Date;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SiteAnnouncementSchema = new Schema<ISiteAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    layout: { type: String, enum: ANNOUNCEMENT_LAYOUTS, default: "image-text" },
    message: { type: String, default: "" },
    image: { type: String, default: "" },
    linkLabel: { type: String, default: "" },
    linkHref: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    startsAt: Date,
    endsAt: Date,
    updatedBy: String,
  },
  { timestamps: true }
);
// The site asks for "switched on, newest first" on every page view.
SiteAnnouncementSchema.index({ isActive: 1, startsAt: -1, updatedAt: -1 });

const SiteAnnouncement: Model<ISiteAnnouncement> =
  mongoose.models.SiteAnnouncement || mongoose.model<ISiteAnnouncement>("SiteAnnouncement", SiteAnnouncementSchema, "site_announcements");
export default SiteAnnouncement;
