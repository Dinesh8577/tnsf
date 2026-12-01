// Copies the WordPress uploads folder into storage/uploads (served at /uploads/...). Safe to re-run.
//   node scripts/migrate-media.mjs [--dry-run]
//   WP_UPLOADS_DIR=<source folder>  UPLOADS_DIR=<destination>   (defaults: ../wp-admin/wp-content/uploads -> ./storage/uploads)
//
// Only images and PDFs are copied. Everything else (PHP, .htaccess, logs, JSON, fonts, plugin caches, private download
// areas and backups) is skipped and counted, so no executable or private file ever enters the new app.
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.resolve(process.env.WP_UPLOADS_DIR || path.join(root, "..", "wp-admin", "wp-content", "uploads"));
const DEST = path.resolve(process.env.UPLOADS_DIR || path.join(root, "storage", "uploads"));
const dryRun = process.argv.includes("--dry-run");

const ALLOWED = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".pdf"]);
// Folders that are plugin internals, caches, logs or private (protected downloads, file-manager backups).
const SKIP_DIRS = new Set(["woocommerce_uploads", "wp-file-manager-pro", "wc-logs", "wpdm-cache", "redux", "ai1wm-backups", "cache", "wp-import-export-lite", "elementor/css", "elementor/thumbs"]);

const stats = { copied: 0, unchanged: 0, bytes: 0, skippedType: new Map(), skippedDir: new Map() };
const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);

async function walk(dir, rel = "") {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || SKIP_DIRS.has(r)) { bump(stats.skippedDir, r); continue; }
      await walk(path.join(dir, e.name), r);
      continue;
    }
    const ext = path.extname(e.name).toLowerCase();
    if (!ALLOWED.has(ext)) { bump(stats.skippedType, ext || e.name); continue; }
    const from = path.join(dir, e.name), to = path.join(DEST, ...r.split("/"));
    const size = (await stat(from)).size;
    const existing = await stat(to).catch(() => null);
    if (existing && existing.size === size) { stats.unchanged++; continue; }
    if (!dryRun) { await mkdir(path.dirname(to), { recursive: true }); await copyFile(from, to); }
    stats.copied++; stats.bytes += size;
  }
}

console.log(`${dryRun ? "[dry run] " : ""}${SRC}\n  -> ${DEST}`);
await walk(SRC);
const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}:${v}`).join("  ") || "none";
console.log(`copied ${stats.copied} files (${(stats.bytes / 1048576).toFixed(1)} MB), ${stats.unchanged} already present`);
console.log(`skipped by type: ${top(stats.skippedType)}`);
console.log(`skipped folders: ${top(stats.skippedDir)}`);
