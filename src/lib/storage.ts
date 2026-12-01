import path from "node:path";

/**
 * Uploaded media (book covers, PDFs, page images). Files live on this machine in storage/uploads and are served by
 * /uploads/[...path]. To move them to a storage account later, upload the folder and set MEDIA_BASE_URL: the route then
 * redirects every /uploads/... URL there, so no stored link has to change.
 */
export const UPLOADS_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOADS_DIR || path.join(process.cwd(), "storage", "uploads"));

/** Only these file types are ever served. */
export const MEDIA_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

/**
 * Maps URL path segments to a file inside UPLOADS_DIR, or null when the request is unsafe or not an allowed type.
 * Rejects traversal (`..`), absolute paths, NUL bytes and anything that resolves outside the uploads folder.
 */
export function resolveUpload(segments: string[]): { file: string; type: string } | null {
  let parts: string[];
  try {
    parts = segments.map((s) => decodeURIComponent(s));
  } catch {
    return null;
  }
  if (parts.length === 0 || parts.some((p) => !p || p === "." || p === ".." || p.includes("\0") || p.includes("/") || p.includes("\\"))) return null;
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOADS_DIR, ...parts);
  if (!file.startsWith(UPLOADS_DIR + path.sep)) return null;
  const type = MEDIA_TYPES[path.extname(file).toLowerCase()];
  return type ? { file, type } : null;
}
