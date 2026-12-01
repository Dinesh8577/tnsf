import { readFileSync, writeFileSync } from "node:fs";
import { dec, strip, rules, classify } from "./lib.mjs";
const L = (n) => JSON.parse(readFileSync(new URL(`../migration/crawl/${n}.json`, import.meta.url), "utf8"));
const pages = L("pages");
const manifest = pages.map((p) => {
  const text = strip(p.content.rendered).length;
  const slug = dec(p.slug);
  return { id: p.id, slug, title: strip(p.title.rendered), link: p.link, modified: p.modified, textChars: text, ...classify(slug, text) };
}).sort((a, b) => a.group.localeCompare(b.group) || a.slug.localeCompare(b.slug));
writeFileSync(new URL("../migration/pages-manifest.json", import.meta.url), JSON.stringify(manifest, null, 1));

const counts = {};
manifest.forEach((m) => (counts[m.group] = (counts[m.group] || 0) + 1));
const prods = L("wc-products"), cats = L("wc-categories"), media = L("media"), posts = L("posts");
const byGroup = (g) => manifest.filter((m) => m.group === g).map((m) => `\`${m.slug.slice(0, 40)}\``).join(", ");

let md = `# tnsf.co.in content inventory\n\nExported ${new Date().toISOString().slice(0, 10)} from the site's public REST API (read-only). Machine-readable page list: \`pages-manifest.json\`.\n\n## Platform\n- WordPress + WooCommerce, built with **Elementor** (67 pages), **Slider Revolution**, Contact Form 7, YITH Wishlist, Paid Memberships Pro, ARMember, PDF Embedder, Ditty News Ticker.\n\n## Totals\n| Item | Count |\n|---|---|\n| Pages | ${pages.length} |\n| Posts | ${posts.length} (announcements) |\n| Products | ${prods.length} (${prods.filter((p) => p.type === "variable").length} variable: Thulir Talent Test 2026, 16 variations by class / test type / mode) |\n| Product categories | ${cats.length} |\n| Media files | ${media.length} (${media.filter((m) => m.mime_type === "application/pdf").length} PDFs) |\n\n## Pages by group\n| Group | Pages | Action |\n|---|---|---|\n`;
for (const [k, , note] of rules) md += `| ${k} | ${counts[k] || 0} | ${note} |\n`;
for (const k of ["article-tamil", "empty-or-misc"]) if (counts[k]) md += `| ${k} | ${counts[k]} | ${k === "article-tamil" ? "Tamil article pages: migrate content" : "Empty: review, likely drop"} |\n`;
md += `\n## Page lists\n`;
for (const k of Object.keys(counts)) md += `\n**${k}** (${counts[k]}): ${byGroup(k)}\n`;
md += `\n## Product categories\n${cats.map((c) => `- ${c.name} (\`${c.slug}\`, ${c.count} products)`).join("\n")}\n\n## Functional features to rebuild\n1. Product catalogue with categories, search, and sale/regular price.\n2. Cart, checkout, Razorpay payment, order confirmation emails, order tracking.\n3. My Account (orders, addresses, profile) and wishlist.\n4. Magazine subscriptions (Thulir, Jantar Mantar, Vignana Siragu, Arivu Thenral, Puthu Vizhuthu, Kuzhanthaikal Thulir) with plans.\n5. Thulir Talent Test 2026: variable product (Class x Test Type x Mode) feeding the API's thulirTalentTest sync.\n6. Contact form (Contact Form 7) and Google map.\n7. Committee tables (office bearers, executive committee, district secretaries).\n8. PDF library (14 PDFs) and embedded PDF viewer pages.\n9. YouTube video embeds on activity pages, image sliders, news ticker.\n10. Links out to the portal (CSC registration, district login).\n\n## Not visible from the public API (needs wp-admin or a DB dump)\nCustomers, orders, coupons, tax/shipping settings, email templates, form submissions, PMPro/ARMember members, menus, redirects.\n`;
writeFileSync(new URL("../migration/INVENTORY.md", import.meta.url), md);
console.log(counts);
