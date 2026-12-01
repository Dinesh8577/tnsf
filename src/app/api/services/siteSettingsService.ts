import dbConnect from "@/lib/mongoose";
import { DEFAULT_SETTINGS, sanitizeSettings, type SiteSettings as Settings } from "@/lib/siteSettings";
import { ApiError } from "../middleware/errorHandler";
import SiteSettings from "../models/SiteSettings";

export class SiteSettingsService {
  /** The saved settings, or the live site's content when nothing has been saved (or the database is unreachable). */
  static async get(): Promise<Settings> {
    try {
      await dbConnect();
      const d = await SiteSettings.findOne({ key: "site" }).lean();
      return d ? sanitizeSettings(JSON.parse(JSON.stringify((d as any).data ?? {}))) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static async save(input: unknown, editor: { id: string }): Promise<Settings> {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiError("Settings are required", 400);
    const data = sanitizeSettings(input);
    if (!data.mainMenu.length) throw new ApiError("The main menu needs at least one item", 400);
    await dbConnect();
    await SiteSettings.updateOne({ key: "site" }, { $set: { data, updatedBy: editor.id } }, { upsert: true });
    return data;
  }

  static async reset(): Promise<Settings> {
    await dbConnect();
    await SiteSettings.deleteOne({ key: "site" });
    return DEFAULT_SETTINGS;
  }
}
