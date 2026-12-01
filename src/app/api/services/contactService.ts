import dbConnect from "@/lib/mongoose";
import ContactMessage from "../models/ContactMessage";
import { ApiError } from "../middleware/errorHandler";
import { sendContactNotificationToAdmin } from "./emailService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactInput = { name?: unknown; email?: unknown; phone?: unknown; subject?: unknown; message?: unknown };

export class ContactService {
  /** Validate, store, and (if mail is configured) notify the office. */
  static async submit(input: ContactInput) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim() : "";
    const message = typeof input.message === "string" ? input.message.trim() : "";
    if (!name) throw new ApiError("Name is required", 400);
    if (!EMAIL_RE.test(email)) throw new ApiError("A valid email is required", 400);
    if (!message) throw new ApiError("Message is required", 400);

    await dbConnect();
    const doc = await ContactMessage.create({
      name,
      email,
      message,
      subject: typeof input.subject === "string" ? input.subject : undefined,
      phone: typeof input.phone === "string" ? input.phone : undefined,
    });

    // Fire-and-forget: a mail failure must not fail the request, the message is already saved.
    sendContactNotificationToAdmin({ name, email, subject: doc.subject, message }).catch((e) => console.error("Contact mail failed:", e));
    return { id: String(doc._id) };
  }
}
