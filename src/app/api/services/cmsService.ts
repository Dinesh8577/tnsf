import { randomBytes } from "node:crypto";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import dbConnect from "@/lib/mongoose";
import { UPLOADS_DIR } from "@/lib/storage";
import { ApiError } from "../middleware/errorHandler";
import SitePage from "../models/SitePage";
import { applyHomeEdits, cleanSlug, RESERVED_SLUGS, validateLayout } from "../utils/cmsSchema";
import { cleanContent } from "../utils/cleanContent";
import { layoutBlockers, layoutToHtml } from "../utils/layoutToHtml";

const FIRST_NEW_PAGE = 10_000_000;
/** The page the site's front door shows (see src/app/(site)/page.tsx). It can be edited but never deleted. */
export const HOME_WP_ID = 1804;
const MAX_REVISIONS = 10;
const TEMPLATES = new Set(["default", "groser-template.php"]);

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const newId = () => randomBytes(4).toString("hex"); // 8 hex chars, the shape Elementor ids have

type Editor = { id: string; name?: string };

const summary = (d: any) => ({
  id: String(d._id),
  wpId: d.wpId as number | undefined,
  type: d.type as "page" | "post",
  slug: d.slug as string,
  title: d.title as string,
  status: d.status as "published" | "draft",
  template: (d.template as string | undefined) ?? "default",
  hasLayout: Array.isArray(d.elementor),
  isHome: d.wpId === HOME_WP_ID,
  updatedAt: (d.modifiedAt ?? d.updatedAt) as string,
});

export class CmsService {
  static async list(opts: { q?: string; status?: string; type?: string; page?: number; perPage?: number }) {
    await dbConnect();
    const { q, status, type, page = 1, perPage = 30 } = opts;
    const filter: Record<string, unknown> = {};
    if (status === "published" || status === "draft") filter.status = status;
    if (type === "page" || type === "post") filter.type = type;
    if (q) {
      const rx = new RegExp(q.slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: rx }, { slug: rx }];
    }
    const [rows, total] = await Promise.all([
      SitePage.find(filter as any).select("wpId type slug title status template elementor.id modifiedAt updatedAt").sort({ type: 1, title: 1 }).skip((page - 1) * perPage).limit(perPage).lean(),
      SitePage.countDocuments(filter as any),
    ]);
    return { items: rows.map((r: any) => ({ ...summary(r), hasLayout: Array.isArray(r.elementor) && r.elementor.length > 0 })), total, page, perPage };
  }

  /** Accepts a Mongo id or the `wp-<number>` shortcut (e.g. wp-1804 for the home page). */
  private static async resolve(id: string): Promise<string> {
    const m = /^wp-(\d+)$/.exec(id);
    if (!m) return id;
    await dbConnect();
    const d = await SitePage.findOne({ wpId: Number(m[1]), type: "page" }).select("_id").lean();
    if (!d) throw new ApiError("Page not found", 404);
    return String(d._id);
  }

  static async get(rawId: string) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const d = await SitePage.findById(id).lean().catch(() => null);
    if (!d) throw new ApiError("Page not found", 404);
    const x: any = d;
    // layoutBlockers: why a section layout cannot become a simple page (empty when it can).
    return { ...summary(x), subtitle: x.subtitle ?? "", html: x.html ?? "", seo: x.seo ?? {}, elementor: x.elementor ?? null, excerpt: x.excerpt ?? "", layoutBlockers: layoutBlockers(x.elementor) };
  }

  static async getByWpId(wpId: number) {
    await dbConnect();
    const d = await SitePage.findOne({ wpId, type: "page" }).select("_id").lean();
    if (!d) throw new ApiError("Page not found", 404);
    return this.get(String(d._id));
  }

  private static async assertSlugFree(slug: string, type: string, exceptId?: string) {
    if (RESERVED_SLUGS.has(slug)) throw new ApiError(`“${slug}” is used by the site itself. Choose another address.`, 409);
    const clash = await SitePage.findOne({ type, slug }).select("_id").lean();
    if (clash && String(clash._id) !== exceptId) throw new ApiError("Another page already uses that address.", 409);
  }

  /** A fresh element id that is not used in `layout`. */
  private static freshIds(layout: any[]): any[] {
    const used = new Set<string>();
    const walk = (els: any[]): any[] =>
      els.map((el) => {
        let id = newId();
        while (used.has(id)) id = newId();
        used.add(id);
        return { ...el, id, elements: el.elements ? walk(el.elements) : [] };
      });
    return walk(layout);
  }

  static async create(input: { title?: unknown; slug?: unknown; subtitle?: unknown; status?: unknown; template?: unknown; from?: unknown }, by: Editor) {
    const title = str(input.title, 160);
    if (!title) throw new ApiError("Enter a page title", 400);
    const slug = cleanSlug(input.slug || title);
    await dbConnect();
    await this.assertSlugFree(slug, "page");
    const last = await SitePage.findOne().sort({ wpId: -1 }).select("wpId").lean();
    const wpId = Math.max(last?.wpId ?? 0, FIRST_NEW_PAGE) + 1;

    let elementor: any[] = [];
    let template = TEMPLATES.has(String(input.template)) ? String(input.template) : "default";
    let html = "";
    const from = str(input.from, 40);
    if (from && from !== "blank") {
      const src: any = await SitePage.findById(from).lean().catch(() => null);
      if (!src) throw new ApiError("The page to copy was not found", 404);
      elementor = this.freshIds(src.elementor ?? []);
      html = src.html ?? "";
      if (!input.template) template = src.template ?? "default";
    }
    const doc = await SitePage.create({
      wpId, type: "page", slug, title, subtitle: str(input.subtitle, 300), html, excerpt: "", group: "page", status: input.status === "published" ? "published" : "draft",
      template, elementor, modifiedAt: new Date(), seo: {},
    });
    void by;
    return this.get(String(doc._id));
  }

  static async update(rawId: string, input: Record<string, unknown>, by: Editor) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const doc: any = await SitePage.findById(id).select("+revisions").catch(() => null);
    if (!doc) throw new ApiError("Page not found", 404);

    const patch: Record<string, unknown> = {};
    if (input.title !== undefined) {
      const t = str(input.title, 160);
      if (!t) throw new ApiError("Enter a page title", 400);
      patch.title = t;
    }
    if (input.subtitle !== undefined) patch.subtitle = str(input.subtitle, 300);
    if (input.slug !== undefined && input.slug !== doc.slug) {
      if (doc.wpId === HOME_WP_ID) throw new ApiError("The home page address cannot be changed", 409);
      const slug = cleanSlug(input.slug);
      await this.assertSlugFree(slug, doc.type, id);
      patch.slug = slug;
    }
    if (input.status !== undefined) {
      if (input.status !== "published" && input.status !== "draft") throw new ApiError("Invalid status", 400);
      if (doc.wpId === HOME_WP_ID && input.status !== "published") throw new ApiError("The home page must stay published", 409);
      patch.status = input.status;
    }
    if (input.template !== undefined && doc.wpId !== HOME_WP_ID) { // the home page's design is fixed
      if (!TEMPLATES.has(String(input.template))) throw new ApiError("Invalid page layout", 400);
      patch.template = input.template;
    }
    if (input.seo !== undefined) {
      const s: any = input.seo ?? {};
      patch.seo = { title: str(s.title, 160), description: str(s.description, 320) };
    }
    if (input.html !== undefined && doc.wpId !== HOME_WP_ID) patch.html = cleanContent(String(input.html).slice(0, 400_000));

    let layoutChanged = false;
    if (input.elementor !== undefined) {
      // The home page: only section titles and carousel card counts change (see applyHomeEdits).
      patch.elementor = doc.wpId === HOME_WP_ID ? applyHomeEdits(doc.toObject().elementor ?? [], input.elementor) : validateLayout(input.elementor);
      layoutChanged = JSON.stringify(patch.elementor) !== JSON.stringify(doc.elementor ?? []);
    }
    if (layoutChanged || patch.html !== undefined || patch.title !== undefined || patch.subtitle !== undefined) {
      // Keep what was there before, so a mistake can be undone.
      const snapshot = { at: new Date(), by: by.name ?? by.id, title: doc.title, subtitle: doc.subtitle ?? "", html: doc.html, template: doc.template, elementor: doc.elementor };
      patch.revisions = [snapshot, ...(doc.revisions ?? [])].slice(0, MAX_REVISIONS);
    }
    patch.modifiedAt = new Date();
    await SitePage.updateOne({ _id: id }, { $set: patch });
    return this.get(id);
  }

  /**
   * Turns a section-layout page into a simple page (title, subtitle, content) edited with a form. The text, pictures,
   * links, lists, maps and PDFs are kept in reading order; columns, spacing and colours are not. The layout stays in
   * History, so it can be restored. Pages with shop sliders, the banner slider or the contact form stay layouts (409).
   */
  static async simplify(rawId: string, by: Editor) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const doc: any = await SitePage.findById(id).select("wpId elementor").lean().catch(() => null);
    if (!doc) throw new ApiError("Page not found", 404);
    if (doc.wpId === HOME_WP_ID) throw new ApiError("The home page keeps its sections: it shows the banner and the shop sliders.", 409);
    if (!Array.isArray(doc.elementor) || doc.elementor.length === 0) throw new ApiError("This page is already a simple page.", 409);
    const blockers = layoutBlockers(doc.elementor);
    if (blockers.length) throw new ApiError(`This page keeps its sections because it shows ${blockers.join(", ")}.`, 409);
    return this.update(id, { html: layoutToHtml(doc.elementor), elementor: [], template: "default" }, by);
  }

  static async remove(rawId: string) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const doc = await SitePage.findById(id).select("wpId").lean().catch(() => null);
    if (!doc) throw new ApiError("Page not found", 404);
    if (doc.wpId === HOME_WP_ID) throw new ApiError("The home page cannot be deleted", 409);
    await SitePage.deleteOne({ _id: id });
  }

  static async revisions(rawId: string) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const d: any = await SitePage.findById(id).select("+revisions").lean().catch(() => null);
    if (!d) throw new ApiError("Page not found", 404);
    return (d.revisions ?? []).map((r: any, i: number) => ({ index: i, at: r.at, by: r.by ?? "", title: r.title ?? "", sections: Array.isArray(r.elementor) ? r.elementor.length : 0 }));
  }

  static async restore(rawId: string, index: number, by: Editor) {
    const id = await this.resolve(rawId);
    await dbConnect();
    const d: any = await SitePage.findById(id).select("+revisions").lean().catch(() => null);
    const rev = d?.revisions?.[index];
    if (!rev) throw new ApiError("That version no longer exists", 404);
    return this.update(id, { title: rev.title ?? d.title, subtitle: rev.subtitle ?? "", html: rev.html ?? "", template: rev.template ?? d.template ?? "default", elementor: rev.elementor ?? [] }, by);
  }

  // ---------------------------------------------------------------- media

  static readonly MEDIA_MAX = 8 * 1024 * 1024;
  private static readonly SIGNATURES: [string, number[]][] = [
    [".jpg", [0xff, 0xd8, 0xff]], [".jpeg", [0xff, 0xd8, 0xff]], [".png", [0x89, 0x50, 0x4e, 0x47]], [".gif", [0x47, 0x49, 0x46, 0x38]], [".pdf", [0x25, 0x50, 0x44, 0x46]],
  ];

  /** Saves an uploaded image or PDF under storage/uploads/YYYY/MM and returns its public address. */
  static async upload(file: { originalname: string; size: number; buffer: Buffer }) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.size > this.MEDIA_MAX) throw new ApiError("Files can be up to 8 MB", 413);
    const buf = file.buffer;
    let ok = this.SIGNATURES.some(([e, sig]) => e === ext && sig.every((b, i) => buf[i] === b));
    if (ext === ".webp") ok = buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP";
    if (!ok) throw new ApiError("Upload a JPG, PNG, GIF, WebP or PDF file", 415);
    const base = path.basename(file.originalname, path.extname(file.originalname)).normalize("NFC").replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "file";
    const now = new Date();
    const dir = path.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, "0"));
    await mkdir(path.join(UPLOADS_DIR, dir), { recursive: true });
    let name = `${base}${ext}`;
    for (let n = 1; ; n++) {
      try {
        await stat(path.join(UPLOADS_DIR, dir, name));
        name = `${base}-${n}${ext}`; // never overwrite an existing file
      } catch {
        break;
      }
    }
    await writeFile(path.join(UPLOADS_DIR, dir, name), buf, { flag: "wx" });
    return { url: `/uploads/${dir.split(path.sep).join("/")}/${encodeURIComponent(name)}`, name, size: file.size, type: ext === ".pdf" ? "pdf" : "image" };
  }

  private static mediaIndex: { at: number; files: { rel: string; mtime: number }[] } | null = null;

  /** Newest files first (by year/month folder, then name), optionally filtered by file name. Cached for a minute. */
  static async listMedia(q: string, limit = 60) {
    if (!this.mediaIndex || Date.now() - this.mediaIndex.at > 60_000) {
      const files: { rel: string; mtime: number }[] = [];
      const walk = async (dir: string, rel: string) => {
        let entries;
        try {
          entries = await readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }
        for (const e of entries) {
          if (e.isDirectory()) await walk(path.join(dir, e.name), rel ? `${rel}/${e.name}` : e.name);
          else if (/\.(jpe?g|png|gif|webp|pdf)$/i.test(e.name) && !/-\d+x\d+\.\w+$/.test(e.name)) files.push({ rel: rel ? `${rel}/${e.name}` : e.name, mtime: 0 }); // skip generated thumbnails
        }
      };
      await walk(UPLOADS_DIR, "");
      files.sort((a, b) => (a.rel < b.rel ? 1 : -1));
      this.mediaIndex = { at: Date.now(), files };
    }
    const needle = q.trim().toLowerCase();
    const rows = (needle ? this.mediaIndex.files.filter((f) => f.rel.toLowerCase().includes(needle)) : this.mediaIndex.files).slice(0, limit);
    return rows.map((f) => ({ url: `/uploads/${f.rel.split("/").map(encodeURIComponent).join("/")}`, name: f.rel, type: /\.pdf$/i.test(f.rel) ? "pdf" : "image" }));
  }

  static resetMediaIndex() {
    this.mediaIndex = null;
  }
}
