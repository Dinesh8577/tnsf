// Brings the shop up to date with the live site (tnsf.co.in) through WooCommerce's public, read-only Store API:
//   - adds products published there since the import, with their pictures (downloaded into the uploads folder),
//   - refreshes every existing product's price, regular (pre-sale) price, stock and option prices,
//   - adds new product categories, refreshes their product counts, and adds any category the live site files a product
//     under that is missing here (links are never removed),
// Never touches pages, editor content, customers or orders, and keeps the category links corrected from the WordPress
// database (`import:catalog`) for products that already exist. Products missing on the live site are only reported,
// unless --hide-missing is given (they are then hidden, not deleted).
//
// Usage:  npm run sync:products [-- --dry-run] [-- --hide-missing]     (reads MONGODB_URI from the environment / .env)
import { mkdir, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dec } from "./lib.mjs";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { cleanContent, toText, localMedia } = await import("../src/app/api/utils/cleanContent.ts");

const STORE = "https://tnsf.co.in/wp-json/wc/store/v1";
const dryRun = process.argv.includes("--dry-run");
const hideMissing = process.argv.includes("--hide-missing");
const IMAGE_EXT = /\.(jpe?g|png|gif|webp)$/i;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HEADERS = { "User-Agent": "tnsf-product-sync (read-only)", Accept: "application/json" };

/** One JSON page. A non-JSON answer (e.g. a bot check) stops the sync: it is reported, never worked around. */
async function getJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  const text = await res.text();
  try {
    return { json: JSON.parse(text), headers: res.headers, status: res.status };
  } catch {
    throw new Error(`The live site did not answer with JSON (status ${res.status}) for ${url}. Try again later.`);
  }
}

async function fetchAll(pathname) {
  const all = [];
  for (let page = 1; ; page++) {
    const sep = pathname.includes("?") ? "&" : "?";
    const { json, headers, status } = await getJson(`${STORE}${pathname}${sep}per_page=50&page=${page}`);
    if (status === 400 || !Array.isArray(json)) break;
    all.push(...json);
    if (page >= Number(headers.get("x-wp-totalpages") || 1) || json.length === 0) break;
    await sleep(800);
  }
  return all;
}

/** Downloads a live picture to the same /uploads/... path, unless it is already there. Images only, size-capped. */
async function fetchPicture(liveUrl, localPath, report) {
  if (!localPath.startsWith("/uploads/") || !IMAGE_EXT.test(localPath) || localPath.includes("..")) return;
  const uploads = path.resolve(root, process.env.UPLOADS_DIR || "storage/uploads");
  const file = path.join(uploads, ...decodeURIComponent(localPath.slice("/uploads/".length)).split("/"));
  if (!file.startsWith(uploads + path.sep)) return;
  if (await stat(file).then(() => true, () => false)) return;
  if (dryRun) { report.pictures++; return; }
  const res = await fetch(liveUrl, { headers: { "User-Agent": HEADERS["User-Agent"] } });
  const type = res.headers.get("content-type") || "";
  const body = Buffer.from(await res.arrayBuffer());
  if (!res.ok || !type.startsWith("image/") || body.length > MAX_IMAGE_BYTES) { report.pictureFailures.push(localPath); return; }
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  report.pictures++;
  await sleep(300);
}

const report = { newProducts: [], priceChanges: [], categoryLinks: [], pictures: 0, pictureFailures: [], newCategories: [], missing: [] };

console.log("Reading the live catalogue…");
const liveCategories = await fetchAll("/products/categories");
const liveProducts = await fetchAll("/products");
const variationsOf = new Map();
for (const p of liveProducts.filter((x) => x.type === "variable")) {
  const vars = [];
  for (const v of p.variations) {
    const { json } = await getJson(`${STORE}/products/${v.id}`);
    vars.push({ wpId: v.id, attributes: Object.fromEntries(v.attributes.map((a) => [a.name, a.value])), price: Number(json.prices.price), sku: json.sku || undefined, inStock: json.is_in_stock });
    await sleep(500);
  }
  variationsOf.set(p.id, vars);
}
// A product's own `categories` list can leave some out (a book filed under Science and Astronomy may list only
// Science), so each category is also asked for its products and the two are combined.
const categoriesOf = new Map(liveProducts.map((p) => [p.id, new Set(p.categories.map((c) => dec(c.slug)))]));
for (const c of liveCategories) {
  for (const p of await fetchAll(`/products?category=${c.id}`)) categoriesOf.get(p.id)?.add(dec(c.slug));
  await sleep(500);
}
console.log(`live: ${liveProducts.length} products, ${liveCategories.length} categories`);

try { process.loadEnvFile(path.join(root, ".env")); } catch { /* no .env: rely on the real environment */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
const mongoose = require("mongoose");
await mongoose.connect(uri);
const products = mongoose.connection.collection("site_products");
const categories = mongoose.connection.collection("site_categories");
const now = new Date();

// Categories: add new ones, refresh counts; names and parents of existing ones stay as imported.
const bySlug = new Map((await categories.find({}, { projection: { slug: 1 } }).toArray()).map((c) => [c.slug, c]));
const catIdToSlug = new Map(liveCategories.map((c) => [c.id, dec(c.slug)]));
for (const c of liveCategories) {
  const slug = dec(c.slug);
  if (!bySlug.has(slug)) {
    report.newCategories.push(slug);
    if (!dryRun) await categories.insertOne({ wpId: c.id, slug, name: toText(c.name), parentSlug: c.parent ? catIdToSlug.get(c.parent) : undefined, count: c.count, image: c.image?.src ? localMedia(c.image.src) : undefined, createdAt: now, updatedAt: now });
  } else if (!dryRun) {
    await categories.updateOne({ slug }, { $set: { count: c.count, updatedAt: now } });
  }
}

// Products.
const existing = new Map((await products.find({}, { projection: { wpId: 1, slug: 1, name: 1, price: 1, regularPrice: 1, inStock: 1, isActive: 1, categories: 1 } }).toArray()).map((p) => [p.wpId, p]));
for (const p of liveProducts) {
  const price = Number(p.prices.price), regularPrice = Number(p.prices.regular_price);
  const variations = variationsOf.get(p.id) ?? [];
  const known = existing.get(p.id);
  if (known) {
    if (known.price !== price || known.regularPrice !== regularPrice || known.inStock !== p.is_in_stock) report.priceChanges.push(`${known.name}: ₹${known.price / 100}→₹${price / 100} (regular ₹${(known.regularPrice ?? 0) / 100}→₹${regularPrice / 100})${known.inStock !== p.is_in_stock ? `, in stock ${known.inStock}→${p.is_in_stock}` : ""}`);
    const addedCats = [...categoriesOf.get(p.id)].filter((s) => !(known.categories ?? []).includes(s));
    if (addedCats.length) report.categoryLinks.push(`${known.name}: + ${addedCats.join(", ")}`);
    if (!dryRun) {
      await products.updateOne(
        { wpId: p.id },
        { $set: { price, regularPrice, inStock: p.is_in_stock, isActive: true, ...(variations.length ? { variations } : {}), updatedAt: now }, ...(addedCats.length ? { $addToSet: { categories: { $each: addedCats } } } : {}) }
      );
    }
    continue;
  }
  const images = p.images.map((i) => ({ src: localMedia(i.src), alt: i.alt || "" }));
  for (const [i, img] of p.images.entries()) await fetchPicture(img.src, images[i].src, report);
  report.newProducts.push(`${toText(p.name)} (₹${price / 100}${regularPrice > price ? `, was ₹${regularPrice / 100}` : ""})`);
  if (dryRun) continue;
  await products.updateOne(
    { wpId: p.id },
    {
      $set: {
        wpId: p.id, slug: dec(p.slug), name: toText(p.name), type: p.type === "variable" ? "variable" : "simple",
        descriptionHtml: cleanContent(p.description), shortDescriptionHtml: cleanContent(p.short_description),
        sku: p.sku || undefined, price, regularPrice, currency: p.prices.currency_code, inStock: p.is_in_stock, images,
        categories: [...categoriesOf.get(p.id)],
        attributes: (p.attributes || []).map((a) => ({ name: a.name, options: (a.terms || []).map((t) => ({ name: t.name, slug: t.slug, ...(t.default ? { isDefault: true } : {}) })) })),
        variations, isActive: true, updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  );
}

// Products no longer published on the live site.
const liveIds = new Set(liveProducts.map((p) => p.id));
for (const p of existing.values()) {
  if (p.isActive === false || liveIds.has(p.wpId)) continue;
  report.missing.push(p.name);
  if (hideMissing && !dryRun) await products.updateOne({ wpId: p.wpId }, { $set: { isActive: false, updatedAt: now } });
}
await mongoose.disconnect();

const list = (title, rows) => console.log(`\n${title}: ${rows.length}${rows.length ? "\n  " + rows.join("\n  ") : ""}`);
console.log(dryRun ? "\nDRY RUN: nothing was saved." : "\nSaved.");
list("New products", report.newProducts);
list("Price / sale / stock changes", report.priceChanges);
list("Category links added", report.categoryLinks);
list("New categories", report.newCategories);
list(`Not on the live site any more${hideMissing ? " (hidden)" : " (left as they are; --hide-missing hides them)"}`, report.missing);
console.log(`\nPictures ${dryRun ? "to download" : "downloaded"}: ${report.pictures}`);
if (report.pictureFailures.length) list("Pictures that could not be downloaded", report.pictureFailures);
