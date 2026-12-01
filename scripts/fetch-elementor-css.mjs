// Saves the Elementor style block of every published Elementor page of the current website into
// scripts/theme/elementor/page-<wp id>.css, so the migrated pages keep their exact spacing, colours and sizes.
// (Elementor prints each page's generated CSS inline in the page; the backup's uploads/elementor/css folder is empty.)
//   node scripts/fetch-elementor-css.mjs        env: WP_DUMP=<.sql>, SITE=https://tnsf.co.in
// build-theme.mjs copies the result to public/theme/elementor/.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WpDump } from "./lib/wpdump.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dump = new WpDump(process.env.WP_DUMP || path.join(root, "..", "tnsfco_demo (4).sql"));
const SITE = (process.env.SITE || "https://tnsf.co.in").replace(/\/$/, "");
const OUT = path.join(root, "scripts", "theme", "elementor");
await mkdir(OUT, { recursive: true });

const slugs = new Map();
for await (const p of dump.rows("wp_posts")) if (p.post_type === "page" && p.post_status === "publish") slugs.set(String(p.ID), p.post_name);
const withLayout = new Set();
for await (const m of dump.rows("wp_postmeta")) if (m.meta_key === "_elementor_data" && m.meta_value && slugs.has(String(m.post_id))) withLayout.add(String(m.post_id));

const ids = [...withLayout];
let ok = 0;
const failed = [];
async function one(id) {
  const res = await fetch(`${SITE}/${/%[0-9a-f]{2}/i.test(slugs.get(id)) ? slugs.get(id) : encodeURIComponent(slugs.get(id))}/`, { headers: { "User-Agent": "Mozilla/5.0 (migration css capture)" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const m = html.match(/<style id=['"]elementor-frontend-inline-css['"][^>]*>([\s\S]*?)<\/style>/);
  if (!m) throw new Error("no elementor style block");
  await writeFile(path.join(OUT, `page-${id}.css`), m[1].trim() + "\n");
}
const queue = [...ids];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const id = queue.shift();
      try { await one(id); ok++; } catch (e) { failed.push(`${slugs.get(id)} (${id}): ${e.message}`); }
    }
  })
);
console.log(`saved ${ok}/${ids.length} page style blocks to scripts/theme/elementor/`);
if (failed.length) console.log("not saved (draft, private or not public on the live site):\n  " + failed.join("\n  "));
