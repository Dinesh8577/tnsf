import { isValidObjectId } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { cleanHref } from "@/lib/siteSettings";
import { ApiError } from "../middleware/errorHandler";
import SiteAnnouncement, { ANNOUNCEMENT_LAYOUTS, type AnnouncementLayout, type ISiteAnnouncement } from "../models/SiteAnnouncement";

/** What the site and the editor see of an announcement. */
export type Announcement = {
  id: string;
  title: string;
  layout: AnnouncementLayout;
  message: string;
  image: string;
  linkLabel: string;
  linkHref: string;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  updatedAt: string;
};

const PER_PAGE = 20;
const MAX_ANNOUNCEMENTS = 200;
/** At most this many show at once (one pop-up, stepped through with Next / Previous). */
const MAX_LIVE = 10;

// Control characters are dropped; newlines stay (the message keeps its line breaks).
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");

/** Media-library paths and http(s) addresses only; anything else (javascript:, data:, protocol-relative) is refused. */
function cleanImage(v: unknown): string {
  const s = text(v, 500);
  if (!s) return "";
  if ((s.startsWith("/") && !s.startsWith("//")) || /^https?:\/\//i.test(s)) return s;
  throw new ApiError("The picture must come from the media library or be a web address (https://…).", 400);
}

function date(v: unknown, label: string): Date | null {
  if (v === undefined || v === null || v === "") return null;
  const d = new Date(typeof v === "string" || typeof v === "number" ? v : NaN);
  if (Number.isNaN(d.getTime())) throw new ApiError(`${label} is not a valid date.`, 400);
  return d;
}

const toAnnouncement = (a: Pick<ISiteAnnouncement, "title" | "layout" | "message" | "image" | "linkLabel" | "linkHref" | "isActive" | "startsAt" | "endsAt" | "updatedAt"> & { _id: unknown }): Announcement => ({
  id: String(a._id),
  title: a.title,
  layout: a.layout ?? "image-text",
  message: a.message ?? "",
  image: a.image ?? "",
  linkLabel: a.linkLabel ?? "",
  linkHref: a.linkHref ?? "",
  isActive: Boolean(a.isActive),
  startsAt: a.startsAt ? new Date(a.startsAt).toISOString() : null,
  endsAt: a.endsAt ? new Date(a.endsAt).toISOString() : null,
  updatedAt: new Date(a.updatedAt).toISOString(),
});

/** Validates and cleans an editor's input into the stored fields. */
function clean(input: Record<string, unknown>) {
  const title = text(input.title, 120);
  if (!title) throw new ApiError("Give the announcement a title.", 400);
  const layout = (input.layout ?? "image-text") as AnnouncementLayout;
  if (!ANNOUNCEMENT_LAYOUTS.includes(layout)) throw new ApiError("Choose what the pop-up shows: image with text, image only or text only.", 400);
  const message = text(input.message, 1000);
  const image = cleanImage(input.image);
  if (layout === "image" && !image) throw new ApiError("Choose a picture for an image-only announcement.", 400);
  const linkLabel = text(input.linkLabel, 40);
  const linkHref = text(input.linkHref, 500) ? cleanHref(input.linkHref) : "";
  if (linkHref === "#") throw new ApiError("The button link must start with /, http://, https://, mailto: or tel:.", 400);
  if (linkLabel && !linkHref) throw new ApiError("Add the address the button should open, or remove the button text.", 400);
  const startsAt = date(input.startsAt, "Show from");
  const endsAt = date(input.endsAt, "Show until");
  if (startsAt && endsAt && endsAt <= startsAt) throw new ApiError("“Show until” must be after “Show from”.", 400);
  return { title, layout, message, image, linkLabel: linkHref ? linkLabel || "Read more" : "", linkHref, isActive: input.isActive !== false, startsAt, endsAt };
}

export class AnnouncementService {
  /** Editor list, newest first. */
  static async list(opts: { page?: number }) {
    await dbConnect();
    const page = Math.max(1, Math.min(1000, Math.floor(opts.page ?? 1)));
    const [rows, total] = await Promise.all([
      SiteAnnouncement.find().sort({ updatedAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
      SiteAnnouncement.countDocuments(),
    ]);
    return { items: rows.map(toAnnouncement), total, page, perPage: PER_PAGE };
  }

  static async get(id: string): Promise<Announcement> {
    if (!isValidObjectId(id)) throw new ApiError("Announcement not found", 404);
    await dbConnect();
    const a = await SiteAnnouncement.findById(id).lean();
    if (!a) throw new ApiError("Announcement not found", 404);
    return toAnnouncement(a);
  }

  static async create(input: Record<string, unknown>, editor: { id: string }): Promise<Announcement> {
    const data = clean(input);
    await dbConnect();
    if ((await SiteAnnouncement.countDocuments()) >= MAX_ANNOUNCEMENTS) throw new ApiError("There are too many announcements. Delete old ones first.", 409);
    const a = await SiteAnnouncement.create({ ...data, startsAt: data.startsAt ?? undefined, endsAt: data.endsAt ?? undefined, updatedBy: editor.id });
    return toAnnouncement(a.toObject());
  }

  static async update(id: string, input: Record<string, unknown>, editor: { id: string }): Promise<Announcement> {
    if (!isValidObjectId(id)) throw new ApiError("Announcement not found", 404);
    const data = clean(input);
    await dbConnect();
    const a = await SiteAnnouncement.findByIdAndUpdate(id, { $set: { ...data, updatedBy: editor.id } }, { new: true }).lean();
    if (!a) throw new ApiError("Announcement not found", 404);
    return toAnnouncement(a);
  }

  static async remove(id: string): Promise<void> {
    if (!isValidObjectId(id)) throw new ApiError("Announcement not found", 404);
    await dbConnect();
    const r = await SiteAnnouncement.deleteOne({ _id: id });
    if (!r.deletedCount) throw new ApiError("Announcement not found", 404);
  }

  /**
   * The announcements the site shows now: switched on and inside their dates, the most recently started first (at most
   * MAX_LIVE). Empty if none (or no database).
   */
  static async live(): Promise<Announcement[]> {
    try {
      await dbConnect();
      const now = new Date();
      const rows = await SiteAnnouncement.find({
        isActive: true,
        $and: [{ $or: [{ startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] }],
      })
        .sort({ startsAt: -1, updatedAt: -1 })
        .limit(MAX_LIVE)
        .lean();
      return rows.map(toAnnouncement);
    } catch {
      return [];
    }
  }
}
