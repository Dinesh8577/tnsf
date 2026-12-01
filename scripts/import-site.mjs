// Imports the exported public WordPress content into MongoDB (site_pages, site_products, site_categories).
// Idempotent: re-running upserts by slug. Never touches the API's own collections.
//
// Usage:  node scripts/import-site.mjs [--dry-run]     (reads MONGODB_URI or MONGODB from the environment / .env)
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dec, strip, classify, PUBLISHED_GROUPS } from "./lib.mjs";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);
const crawl = (n) => JSON.parse(readFileSync(new URL(`migration/crawl/${n}.json`, root), "utf8"));
const dryRun = process.argv.includes("--dry-run");

const mongoose = require("mongoose");
// The same sanitiser the app uses (plain TypeScript, run directly by Node's type stripping).
const { cleanContent, toText, localMedia } = await import("../src/app/api/utils/cleanContent.ts");

const stripOrigin = (u) => (u || "").replace(/^https?:\/\/(www\.)?tnsf\.co\.in/i, "");

function buildPages() {
  const rows = [];
  for (const p of crawl("pages")) {
    const slug = dec(p.slug);
    const text = strip(p.content.rendered).length;
    const { group } = classify(slug, text);
    const html = cleanContent(p.content.rendered);
    rows.push({
      wpId: p.id, type: "page", slug, title: toText(p.title.rendered) || slug, html,
      excerpt: toText(p.excerpt?.rendered).slice(0, 300),
      group, status: PUBLISHED_GROUPS.has(group) && html ? "published" : "draft",
      legacyUrl: stripOrigin(p.link), modifiedAt: new Date(p.modified_gmt + "Z"),
    });
  }
  for (const p of crawl("posts")) {
    const html = cleanContent(p.content.rendered);
    rows.push({
      wpId: p.id, type: "post", slug: dec(p.slug), title: toText(p.title.rendered), html,
      excerpt: toText(p.excerpt?.rendered).slice(0, 300), group: "announcement",
      status: html ? "published" : "draft", legacyUrl: stripOrigin(p.link), modifiedAt: new Date(p.modified_gmt + "Z"),
    });
  }
  return rows;
}

function buildCategories() {
  const cats = crawl("wc-categories");
  const byId = new Map(cats.map((c) => [c.id, c.slug]));
  return cats.map((c) => ({ wpId: c.id, slug: dec(c.slug), name: toText(c.name), parentSlug: c.parent ? dec(byId.get(c.parent) || "") : undefined, count: c.count, image: c.image?.src ? localMedia(c.image.src) : undefined }));
}

function buildProducts() {
  const variations = crawl("wc-variations");
  return crawl("wc-products").map((p) => {
    const vars = variations.filter((v) => v.parent === p.id).map((v) => ({
      wpId: v.id,
      attributes: Object.fromEntries(v.attributes.map((a) => [a.name, a.value])),
      price: Number(v.prices.price), sku: v.sku, inStock: v.is_in_stock,
    }));
    return {
      wpId: p.id, slug: dec(p.slug), name: toText(p.name), type: p.type === "variable" ? "variable" : "simple",
      descriptionHtml: cleanContent(p.description), shortDescriptionHtml: cleanContent(p.short_description),
      sku: p.sku || undefined, price: Number(p.prices.price), regularPrice: Number(p.prices.regular_price),
      currency: p.prices.currency_code, inStock: p.is_in_stock,
      images: p.images.map((i) => ({ src: localMedia(i.src), alt: i.alt || "" })),
      categories: p.categories.map((c) => dec(c.slug)),
      attributes: (p.attributes || []).map((a) => ({ name: a.name, options: (a.terms || []).map((t) => ({ name: t.name, slug: t.slug, ...(t.default ? { isDefault: true } : {}) })) })),
      variations: vars, isActive: true,
    };
  });
}

const pages = buildPages(), products = buildProducts(), categories = buildCategories();
const published = pages.filter((p) => p.status === "published").length;
console.log(`pages: ${pages.length} (${published} published, ${pages.length - published} draft) | products: ${products.length} | categories: ${categories.length}`);
if (dryRun) process.exit(0);

try { process.loadEnvFile(new URL(".env", root)); } catch { /* no .env: rely on the real environment */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
await mongoose.connect(uri);
const db = mongoose.connection;
const upsert = async (collection, keyFn, rows) => {
  const now = new Date();
  const res = await db.collection(collection).bulkWrite(
    rows.map((r) => ({ updateOne: { filter: keyFn(r), update: { $set: { ...r, updatedAt: now }, $setOnInsert: { createdAt: now } }, upsert: true } }))
  );
  console.log(`${collection}: ${res.upsertedCount} new, ${res.modifiedCount} updated`);
};
await upsert("site_pages", (r) => ({ type: r.type, slug: r.slug }), pages);
await upsert("site_products", (r) => ({ slug: r.slug }), products);
await upsert("site_categories", (r) => ({ slug: r.slug }), categories);
await mongoose.disconnect();
