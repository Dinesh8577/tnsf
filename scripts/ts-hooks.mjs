// Node module-resolution hooks that let scripts import the app's TypeScript directly (Node strips the types itself):
//   - the "@/..." alias maps to ./src/...
//   - extensionless relative imports inside src/ resolve to .ts / index.ts
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");

const candidates = (base) => [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, "index.ts")];
const firstFile = (base) => candidates(base).find((p) => existsSync(p) && statSync(p).isFile());

export async function resolve(specifier, context, nextResolve) {
  let target = null;
  if (specifier.startsWith("@/")) target = path.join(src, specifier.slice(2));
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const parent = fileURLToPath(context.parentURL);
    if (parent.startsWith(src)) target = path.resolve(path.dirname(parent), specifier);
  }
  if (target) {
    const file = firstFile(target);
    if (file) return nextResolve(pathToFileURL(file).href, context);
  }
  return nextResolve(specifier, context);
}
