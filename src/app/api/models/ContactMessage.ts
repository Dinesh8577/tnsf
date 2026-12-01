import mongoose, { Document, Model, Schema } from "mongoose";

export interface IContactMessage extends Document {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  handled: boolean;
  /** "website" for new messages, "wordpress-form" for submissions migrated from the old site. */
  source?: string;
  /** Id of the migrated WordPress submission (with source), so re-running the import never duplicates. */
  wpId?: number;
  extra?: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 120 },
    email: { type: String, required: [true, "A valid email is required"], trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 30 },
    subject: { type: String, trim: true, maxlength: 200 },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 5000 },
    handled: { type: Boolean, default: false },
    source: { type: String, default: "website", index: true },
    wpId: Number,
    extra: { type: Map, of: String },
  },
  { timestamps: true }
);

ContactMessageSchema.index({ source: 1, wpId: 1 }, { unique: true, partialFilterExpression: { wpId: { $type: "number" } } });

const ContactMessage: Model<IContactMessage> =
  mongoose.models.ContactMessage || mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema, "contact_messages");
export default ContactMessage;
