import { existsSync } from "node:fs";
import { resolveUpload } from "@/lib/storage";

/** WordPress thumbnail variant of an uploaded image (`x.jpg` -> `x-183x194.jpg`) when that file exists locally, else the original. */
export function thumb(src: string | undefined, size: string): string | undefined {
  const m = src?.match(/^(\/uploads\/.+)\.(jpe?g|png|webp)$/i);
  if (!m) return src;
  const cand = `${m[1]}-${size}.${m[2]}`;
  const found = resolveUpload(cand.replace(/^\/uploads\//, "").split("/"));
  return found && existsSync(found.file) ? cand : src;
}
