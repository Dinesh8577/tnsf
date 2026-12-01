import mongoose, { Document, Model, Schema } from "mongoose";

/** One document (key "site") holding the header, footer and notice-strip content edited in the website editor. */
export interface ISiteSettings extends Document {
  key: string;
  data: unknown;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, default: {} },
    updatedBy: String,
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> = mongoose.models.SiteSettings || mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema, "site_settings");
export default SiteSettings;
