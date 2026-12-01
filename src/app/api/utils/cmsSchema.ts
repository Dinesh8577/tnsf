import { ApiError } from "../middleware/errorHandler";
import type { ElementorElement } from "@/types/site";

/**
 * Validation of a page layout sent by the website editor. The layout is stored as the same element tree Elementor used
 * (containers / sections / columns / widgets), so imported pages and pages built in the editor share one renderer.
 * Everything the editor sends is untrusted input: shape, sizes and ids are checked here, and text / HTML / links are
 * sanitised when the page is rendered (see cleanContent.ts and the renderer).
 */
const EL_TYPES = new Set(["container", "section", "column", "widget"]);
const ID_RE = /^[A-Za-z0-9]{3,16}$/;
const WIDGET_RE = /^[a-z0-9_-]{2,60}$/;
export const MAX_DEPTH = 8;
export const MAX_NODES = 600;
const MAX_SETTINGS_BYTES = 40_000;
const MAX_PAGE_BYTES = 1_500_000;

/** Widgets the editor can create and the renderer draws (imported pages may carry others, which are kept untouched). */
export const EDITABLE_WIDGETS = [
  "heading", "text-editor", "image", "button", "spacer", "divider", "icon-list", "icon-box", "image-box", "social-icons",
  "google_maps", "embedpress_pdf", "image-carousel", "vi-product-c2-id", "vi-product-v8-id", "vi-product-tb-category-id", "slider_revolution", "contact-form",
] as const;

const bad = (msg: string): never => {
  throw new ApiError(msg, 400);
};

const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** JSON-only value check: no functions, no huge strings, no prototype tricks. */
function cleanValue(v: unknown, depth = 0): unknown {
  if (depth > 6) return bad("A setting is nested too deeply");
  if (v === null || typeof v === "boolean") return v;
  if (typeof v === "number") return Number.isFinite(v) ? v : bad("A setting holds an invalid number");
  if (typeof v === "string") return v.length > 30_000 ? bad("A text value is too long") : v;
  if (Array.isArray(v)) return v.slice(0, 200).map((x) => cleanValue(x, depth + 1));
  if (isPlainObject(v)) {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
      if (k.length > 80) return bad("A setting name is too long");
      out[k] = cleanValue(val, depth + 1);
    }
    return out;
  }
  return bad("A setting holds an unsupported value");
}

export function validateLayout(input: unknown): ElementorElement[] {
  if (!Array.isArray(input)) return bad("The page layout must be a list of sections");
  if (JSON.stringify(input).length > MAX_PAGE_BYTES) return bad("The page is too large");
  const seen = new Set<string>();
  let count = 0;

  const walk = (el: unknown, depth: number): ElementorElement => {
    if (!isPlainObject(el)) return bad("A section or widget is malformed");
    if (depth > MAX_DEPTH) return bad(`Sections are nested more than ${MAX_DEPTH} levels deep`);
    if (++count > MAX_NODES) return bad(`A page can hold at most ${MAX_NODES} sections and widgets`);
    const id = String(el.id ?? "");
    if (!ID_RE.test(id)) return bad("An element has an invalid id");
    if (seen.has(id)) return bad("Two elements share the same id");
    seen.add(id);
    const elType = String(el.elType ?? "");
    if (!EL_TYPES.has(elType)) return bad("An element has an unknown type");
    const out: ElementorElement = { id, elType: elType as ElementorElement["elType"], settings: {}, elements: [] };
    if (elType === "widget") {
      const w = String(el.widgetType ?? "");
      if (!WIDGET_RE.test(w)) return bad("A widget has an invalid type");
      out.widgetType = w;
    }
    if (el.isInner === true) out.isInner = true;
    const settings = el.settings === undefined ? {} : cleanValue(el.settings);
    if (!isPlainObject(settings)) return bad("An element has invalid settings");
    if (JSON.stringify(settings).length > MAX_SETTINGS_BYTES) return bad("An element's settings are too large");
    out.settings = settings;
    const kids = el.elements === undefined ? [] : el.elements;
    if (!Array.isArray(kids)) return bad("An element has invalid children");
    if (elType === "widget" && kids.length) return bad("A widget cannot contain other elements");
    out.elements = kids.map((k) => walk(k, depth + 1));
    return out;
  };
  return input.map((el) => walk(el, 1));
}

/** Slugs are flat (`/aboutus/`), lower-case latin letters, digits and dashes, or Tamil/other letters kept as typed. */
export function cleanSlug(raw: unknown): string {
  const s = String(raw ?? "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}\p{M}-]/gu, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!s || s.length > 120) return bad("Enter a page address using letters, numbers and dashes");
  return s;
}

/** Addresses the site itself uses, which a page must never shadow. */
export const RESERVED_SLUGS = new Set([
  "api", "admin", "shop", "cart", "checkout", "my-account", "product", "product-category", "uploads", "theme", "sitemap.xml", "robots.txt", "_next", "static",
]);

/** Product carousels on the landing page whose settings the Home page screen may change. */
const HOME_CAROUSELS = new Set(["vi-product-c2-id", "vi-product-v8-id"]);
const HEX = /^#[0-9a-f]{6}$/i;

/** A whole number in range, or undefined when not sent (empty); out of range or not a number is refused. */
function intIn(v: unknown, min: number, max: number, what: string): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) return bad(`${what} must be between ${min} and ${max}`);
  return n;
}

/** The carousel settings the Home page screen sends (`settings.tnsf.slider`), checked; unknown keys are dropped. */
export function cleanCarousel(raw: unknown) {
  const o = isPlainObject(raw) ? raw : {};
  const pv = isPlainObject(o.perView) ? o.perView : {};
  if (o.mode !== undefined && o.mode !== "dynamic" && o.mode !== "static") bad("Choose moving or still cards");
  const out = {
    count: intIn(o.count, 2, 24, "The number of products"),
    perView: { d: intIn(pv.d, 1, 6, "Cards on a computer"), t: intIn(pv.t, 1, 4, "Cards on a tablet"), m: intIn(pv.m, 1, 2, "Cards on a phone") },
    mode: o.mode as "dynamic" | "static" | undefined,
    cardHeight: intIn(o.cardHeight, 120, 600, "Card height"),
    cardWidth: intIn(o.cardWidth, 120, 600, "Card width"),
  };
  const clean = JSON.parse(JSON.stringify(out)) as Record<string, unknown>; // drops the empty ones
  if (Object.keys(clean.perView as object).length === 0) delete clean.perView;
  return clean;
}

/**
 * The landing page's layout is fixed: from what the editor sends, only heading titles (plain text, up to 120
 * characters), the background colour of a section that holds a product carousel and the carousels' settings
 * (`cleanCarousel`) are taken, matched by element id; everything else stays as stored.
 */
export function applyHomeEdits(current: ElementorElement[], incoming: unknown): ElementorElement[] {
  const sent = new Map<string, Record<string, unknown>>();
  const collect = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const el of list) {
      if (!isPlainObject(el)) continue;
      if (typeof el.id === "string" && isPlainObject(el.settings)) sent.set(el.id, el.settings);
      collect(el.elements);
    }
  };
  collect(incoming);
  const hasCarousel = (el: ElementorElement): boolean => (el.elType === "widget" && HOME_CAROUSELS.has(el.widgetType ?? "")) || (el.elements ?? []).some(hasCarousel);
  const withTnsf = (settings: Record<string, unknown>, patch: Record<string, unknown>) => {
    const tnsf = { ...(isPlainObject(settings.tnsf) ? settings.tnsf : {}), ...patch };
    for (const k of Object.keys(tnsf)) if (tnsf[k] === undefined) delete tnsf[k];
    return { ...settings, tnsf };
  };
  const walk = (els: ElementorElement[], top: boolean): ElementorElement[] =>
    els.map((el) => {
      const got = sent.get(el.id);
      let settings = el.settings;
      if (got && top && el.elType !== "widget" && hasCarousel(el) && isPlainObject(got.tnsf) && "bg" in got.tnsf) {
        const bg = got.tnsf.bg;
        if (bg !== undefined && bg !== null && bg !== "" && !(typeof bg === "string" && HEX.test(bg))) bad("Choose a background colour");
        settings = withTnsf(settings, { bg: typeof bg === "string" && bg ? bg : undefined });
      }
      if (got && el.elType === "widget" && el.widgetType === "heading" && typeof got.title === "string") {
        const title = got.title.replace(/<[^>]*>/g, "").trim().slice(0, 120);
        if (!title) bad("A section title cannot be empty");
        settings = { ...settings, title };
      }
      if (got && el.elType === "widget" && HOME_CAROUSELS.has(el.widgetType ?? "") && isPlainObject(got.tnsf) && "slider" in got.tnsf) {
        settings = withTnsf(settings, { slider: cleanCarousel(got.tnsf.slider) });
      }
      return { ...el, settings, elements: walk(el.elements ?? [], false) };
    });
  return walk(current, true);
}
