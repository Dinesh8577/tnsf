// Verifies that every /uploads/... link stored in pages, products and categories points at a file in storage/uploads.
//   node scripts/check-media-links.mjs        (MONGODB_URI = the database to check)
import { access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* no .env */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
const UPLOADS = path.resolve(process.env.UPLOADS_DIR || path.join(root, "storage", "uploads"));

await mongoose.connect(uri);
const db = mongoose.connection.db;
const refs = new Map(); // url -> where it was found
const add = (url, where) => { if (url?.startsWith("/uploads/")) refs.set(url.split("?")[0].split("#")[0], where); };
const scan = (html, where) => { for (const m of (html || "").matchAll(/(?:src|href)="(\/uploads\/[^"]+)"/g)) add(m[1], where); };
for await (const p of db.collection("site_pages").find({}, { projection: { html: 1, slug: 1 } })) scan(p.html, `page:${p.slug}`);
for await (const p of db.collection("site_products").find({}, { projection: { descriptionHtml: 1, shortDescriptionHtml: 1, images: 1, slug: 1 } })) {
  scan(p.descriptionHtml, `product:${p.slug}`); scan(p.shortDescriptionHtml, `product:${p.slug}`);
  for (const i of p.images || []) add(i.src, `product:${p.slug}`);
}
for await (const c of db.collection("site_categories").find({}, { projection: { image: 1, slug: 1 } })) add(c.image, `category:${c.slug}`);

const missing = [];
for (const [url, where] of refs) {
  const file = path.join(UPLOADS, ...decodeURIComponent(url.slice("/uploads/".length)).split("/"));
  try { await access(file); } catch { missing.push({ url, where }); }
}
console.log(`${refs.size} distinct /uploads links checked, ${missing.length} missing`);
for (const m of missing.slice(0, 15)) console.log(`  MISSING ${m.url}  (${m.where})`);
await mongoose.disconnect();
process.exit(missing.length ? 1 : 0);
