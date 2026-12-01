// Preload with:  node --import ./scripts/register-ts.mjs scripts/<script>.mjs
import { register } from "node:module";

register("./ts-hooks.mjs", import.meta.url);
