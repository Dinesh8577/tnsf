// Read-only export of tnsf.co.in public content via its open REST APIs.
// Output: migration/crawl/*.json   Usage: node scripts/export-public.mjs
import { mkdir, writeFile } from "node:fs/promises";

const BASE = "https://tnsf.co.in/wp-json";
const OUT = new URL("../migration/crawl/", import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (content-migration)" } });
    const text = await res.text();
    try {
      return { json: JSON.parse(text), headers: res.headers, status: res.status };
    } catch {
      await sleep(3000 * i); // bot-verification page or transient error: back off
    }
  }
  throw new Error(`Non-JSON response after retries: ${url}`);
}

async function fetchAll(path, perPage = 50) {
  const all = [];
  for (let page = 1; ; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const { json, headers, status } = await getJson(`${BASE}${path}${sep}per_page=${perPage}&page=${page}`);
    if (status === 400 || !Array.isArray(json)) break; // past the last page
    all.push(...json);
    const totalPages = Number(headers.get("x-wp-totalpages") || 1);
    if (page >= totalPages || json.length === 0) break;
    await sleep(800);
  }
  return all;
}

const jobs = {
  pages: "/wp/v2/pages?status=publish",
  posts: "/wp/v2/posts",
  categories: "/wp/v2/categories",
  media: "/wp/v2/media",
  "wc-products": "/wc/store/v1/products",
  "wc-categories": "/wc/store/v1/products/categories",
};

await mkdir(OUT, { recursive: true });
for (const [name, path] of Object.entries(jobs)) {
  try {
    const data = await fetchAll(path);
    await writeFile(new URL(`${name}.json`, OUT), JSON.stringify(data, null, 1));
    console.log(`${name}: ${data.length}`);
  } catch (e) {
    console.log(`${name}: FAILED ${e.message}`);
  }
  await sleep(1500);
}

// Variation prices for variable products (the list endpoint only returns ids + attributes).
try {
  const products = JSON.parse(await (await import("node:fs/promises")).readFile(new URL("wc-products.json", OUT), "utf8"));
  const variations = [];
  for (const p of products.filter((x) => x.type === "variable")) {
    for (const v of p.variations) {
      const { json } = await getJson(`${BASE}/wc/store/v1/products/${v.id}`);
      variations.push({ id: v.id, parent: p.id, attributes: v.attributes, prices: json.prices, is_in_stock: json.is_in_stock, sku: json.sku });
      await sleep(600);
    }
  }
  await writeFile(new URL("wc-variations.json", OUT), JSON.stringify(variations, null, 1));
  console.log(`wc-variations: ${variations.length}`);
} catch (e) {
  console.log(`wc-variations: FAILED ${e.message}`);
}
