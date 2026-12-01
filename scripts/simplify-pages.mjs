// Turns every section-layout page that can be one into a simple page (title, subtitle, content), the same as
// "Convert to a simple page" in the website editor. Pages with the banner slider, shop sliders or the contact form, and
// the home page, keep their sections.
//
// Before changing anything it writes every page it will convert (sections included) to
// storage/backups/pages-before-simplify-<time>.json; each page's History also keeps its sections version (same rules as
// CmsService.simplify, which the editor's button uses).
//
// Usage:  npm run pages:simplify -- --dry-run     (lists what would change)
//         npm run pages:simplify                  (converts)
import mongoose from "mongoose";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* no .env: use the real environment */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
const dryRun = process.argv.includes("--dry-run");

const { default: SitePage } = await import("../src/app/api/models/SitePage.ts");
const { layoutBlockers, layoutToHtml } = await import("../src/app/api/utils/layoutToHtml.ts");
const { cleanContent } = await import("../src/app/api/utils/cleanContent.ts");
// Same values as cmsService.ts (which this script cannot import: it pulls in Next.js).
const HOME_WP_ID = 1804;
const MAX_REVISIONS = 10;

await mongoose.connect(uri);
try {
  const pages = await SitePage.find({ type: "page", "elementor.0": { $exists: true } }).lean();
  const convert = [], keep = [];
  for (const p of pages) {
    const why = p.wpId === HOME_WP_ID ? ["it is the home page"] : layoutBlockers(p.elementor);
    (why.length ? keep : convert).push({ p, why });
  }
  for (const { p, why } of keep) console.log(`keep     /${p.slug}/  (${why.join(", ")})`);
  for (const { p } of convert) console.log(`${dryRun ? "would convert" : "convert "} /${p.slug}/`);
  console.log(`\n${convert.length} to convert, ${keep.length} keep their sections.`);
  if (dryRun || convert.length === 0) process.exit(0);

  const dir = path.join(root, "storage", "backups");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `pages-before-simplify-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(file, JSON.stringify(convert.map(({ p }) => p), null, 1));
  console.log(`Backup: ${path.relative(root, file)}`);

  let done = 0;
  for (const { p } of convert) {
    try {
      // As CmsService.simplify: the sections version goes to History first, so the editor can restore it.
      const full = await SitePage.findById(p._id).select("+revisions").lean();
      const snapshot = { at: new Date(), by: "pages:simplify", title: full.title, subtitle: full.subtitle ?? "", html: full.html, template: full.template, elementor: full.elementor };
      await SitePage.updateOne({ _id: p._id }, { $set: {
        html: cleanContent(layoutToHtml(full.elementor)), elementor: [], template: "default", modifiedAt: new Date(),
        revisions: [snapshot, ...(full.revisions ?? [])].slice(0, MAX_REVISIONS),
      } });
      done++;
    } catch (e) {
      console.error(`failed   /${p.slug}/: ${e instanceof Error ? e.message : e}`);
    }
  }
  console.log(`Converted ${done} of ${convert.length}.`);
} finally {
  await mongoose.disconnect();
}
