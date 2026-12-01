// Corrects the catalogue and pages from the WordPress database (the REST export used by import-site.mjs omits some
// products' categories and all page layouts). Run AFTER `npm run import:site`:
//   node scripts/import-wp-catalog.mjs [--dry-run]
//   - site_categories: every product category with its parent and real product count
//   - site_products.categories: the real category links (by WordPress id)
//   - site_pages: every published WordPress page (added if missing) with its Elementor layout JSON and template
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WpDump } from "./lib/wpdump.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dump = new WpDump(process.env.WP_DUMP || path.join(root, "..", "tnsfco_demo (4).sql"));
const dryRun = process.argv.includes("--dry-run");
const dec = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

const terms = new Map();
for await (const t of dump.rows("wp_terms")) terms.set(t.term_id, t);
const tax = new Map(); // term_taxonomy_id -> row (product_cat only)
for await (const t of dump.rows("wp_term_taxonomy")) if (t.taxonomy === "product_cat") tax.set(t.term_taxonomy_id, t);

const publishedProducts = new Set(), menuOrders = new Map(), pageIds = new Map(), pageRows = new Map();
for await (const p of dump.rows("wp_posts")) {
  if (p.post_type === "product" && p.post_status === "publish") { publishedProducts.add(p.ID); menuOrders.set(p.ID, Number(p.menu_order) || 0); }
  if (p.post_type === "page" && p.post_status === "publish") { pageIds.set(p.ID, p.post_name); pageRows.set(p.ID, p); }
}
const byProduct = new Map();
const liveCount = new Map();
for await (const r of dump.rows("wp_term_relationships")) {
  const t = tax.get(r.term_taxonomy_id);
  if (!t || !publishedProducts.has(r.object_id)) continue;
  const slug = dec(terms.get(t.term_id).slug);
  (byProduct.get(r.object_id) ?? byProduct.set(r.object_id, []).get(r.object_id)).push(slug);
  liveCount.set(slug, (liveCount.get(slug) ?? 0) + 1);
}
const categories = [...tax.values()].map((t) => {
  const term = terms.get(t.term_id), parent = t.parent !== "0" ? terms.get([...tax.values()].find((x) => x.term_id === t.parent)?.term_id) : null;
  return { wpId: Number(t.term_id), slug: dec(term.slug), name: term.name.replace(/&amp;/g, "&"), parentSlug: parent ? dec(parent.slug) : undefined, count: liveCount.get(dec(term.slug)) ?? 0 };
}).filter((c) => c.slug !== "uncategorized");

const elementor = new Map(), templates = new Map();
for await (const m of dump.rows("wp_postmeta")) {
  if (!pageIds.has(m.post_id)) continue;
  if (m.meta_key === "_elementor_data" && m.meta_value) { try { elementor.set(m.post_id, JSON.parse(m.meta_value)); } catch { /* skip malformed */ } }
  if (m.meta_key === "_wp_page_template") templates.set(m.post_id, m.meta_value);
}

console.log(`categories: ${categories.length}; products with categories: ${byProduct.size}/${publishedProducts.size}; pages with Elementor layout: ${elementor.size}/${pageIds.size}`);
console.log("category counts:", categories.filter((c) => c.count).map((c) => `${c.slug}:${c.count}`).join(" "));
if (dryRun) process.exit(0);

const { default: mongoose } = await import("mongoose");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* no .env */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
await mongoose.connect(uri);
const db = mongoose.connection;
const now = new Date();
await db.collection("site_categories").bulkWrite(categories.map((c) => ({ updateOne: { filter: { slug: c.slug }, update: { $set: { ...c, updatedAt: now }, $setOnInsert: { createdAt: now } }, upsert: true } })));
await db.collection("site_products").bulkWrite([...byProduct].map(([wpId, cats]) => ({ updateOne: { filter: { wpId: Number(wpId) }, update: { $set: { categories: cats, menuOrder: menuOrders.get(wpId) ?? 0, updatedAt: now } } } })));
// Every page published in WordPress is published here too (some were missing from the REST export, others were held
// back as drafts); the layout, template and WordPress id are always taken from the database.
// Widgets the new site can render (src/app/(site)/_components/elementor/ElementorRenderer.tsx). Demo/template pages built with
// other theme widgets (home-4, homepage-two, ...) stay unpublished instead of showing half a page.
const SUPPORTED = new Set(["heading", "image", "text-editor", "button", "spacer", "divider", "icon-list", "icon-box", "image-box", "image-carousel", "social-icons", "google_maps", "embedpress_pdf", "slider_revolution", "vi-product-c2-id", "vi-product-v8-id", "vi-product-tb-category-id"]);
const unsupported = (els) => (els ?? []).some((e) => (e.elType === "widget" && !SUPPORTED.has(e.widgetType)) || unsupported(e.elements));
const { cleanContent, toText } = await import("../src/app/api/utils/cleanContent.ts");
await db.collection("site_pages").bulkWrite([...pageIds].map(([id, slug]) => {
  const row = pageRows.get(id);
  const html = cleanContent(row.post_content || "");
  const hold = elementor.has(id) && unsupported(elementor.get(id));
  return {
    updateOne: {
      filter: { type: "page", slug: dec(slug) },
      update: {
        $set: { wpId: Number(id), template: templates.get(id) || "default", ...(hold ? {} : { status: "published" }), ...(elementor.has(id) ? { elementor: elementor.get(id) } : {}), updatedAt: now },
        $setOnInsert: { title: toText(row.post_title) || dec(slug), html, excerpt: "", group: "page", ...(hold ? { status: "draft" } : {}), createdAt: now },
      },
      upsert: true,
    },
  };
}));
console.log("updated site_categories, site_products, site_pages");
await mongoose.disconnect();
