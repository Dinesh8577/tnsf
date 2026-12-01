/* eslint-disable @typescript-eslint/no-explicit-any */
import type { El } from "./types";

/** 8 hex characters, the same shape Elementor ids have. */
export const uid = (): string => {
  const a = new Uint8Array(4);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
};

const widget = (widgetType: string, settings: Record<string, any> = {}): El => ({ id: uid(), elType: "widget", widgetType, settings, elements: [] });
const container = (settings: Record<string, any>, elements: El[], inner = false): El => ({ id: uid(), elType: "container", ...(inner ? { isInner: true } : {}), settings: { content_width: "boxed", ...settings }, elements });

export type WidgetDef = { type: string; label: string; group: "Basic" | "Media" | "Shop" | "Other"; make: () => El };

export const WIDGETS: WidgetDef[] = [
  { type: "heading", label: "Heading", group: "Basic", make: () => widget("heading", { title: "Heading", header_size: "h2", size: "default" }) },
  { type: "text-editor", label: "Text", group: "Basic", make: () => widget("text-editor", { editor: "<p>Write your text here.</p>" }) },
  { type: "button", label: "Button", group: "Basic", make: () => widget("button", { text: "Click here", link: { url: "#" }, size: "sm", align: "left" }) },
  { type: "icon-list", label: "List with icons", group: "Basic", make: () => widget("icon-list", { icon_list: [{ _id: uid(), text: "First item", selected_icon: { value: "fas fa-check" } }, { _id: uid(), text: "Second item", selected_icon: { value: "fas fa-check" } }] }) },
  { type: "social-icons", label: "Social icons", group: "Basic", make: () => widget("social-icons", { social_icon_list: [{ _id: uid(), social_icon: { value: "fab fa-facebook" }, link: { url: "https://www.facebook.com/tamilnaduscienceforum/" } }], shape: "rounded" }) },
  { type: "divider", label: "Divider line", group: "Basic", make: () => widget("divider") },
  { type: "spacer", label: "Space", group: "Basic", make: () => widget("spacer", { space: { size: 40 } }) },
  { type: "image", label: "Image", group: "Media", make: () => widget("image", { image: { url: "", alt: "" }, image_size: "full", align: "center" }) },
  { type: "image-box", label: "Image with text", group: "Media", make: () => widget("image-box", { image: { url: "" }, title_text: "Title", description_text: "A short description." }) },
  { type: "icon-box", label: "Icon with text", group: "Media", make: () => widget("icon-box", { selected_icon: { value: "fas fa-star" }, title_text: "Title", description_text: "A short description." }) },
  { type: "image-carousel", label: "Image gallery", group: "Media", make: () => widget("image-carousel", { carousel: [] }) },
  { type: "embedpress_pdf", label: "PDF document", group: "Media", make: () => widget("embedpress_pdf", { embedpress_pdf_Uploader: { url: "" } }) },
  { type: "google_maps", label: "Map", group: "Media", make: () => widget("google_maps", { address: "245, Avvai Shanmugam Salai, Chennai", zoom: { size: 14 } }) },
  { type: "vi-product-c2-id", label: "Product slider", group: "Shop", make: () => widget("vi-product-c2-id", { product_categories: [] }) },
  { type: "vi-product-v8-id", label: "Product grid", group: "Shop", make: () => widget("vi-product-v8-id", { products_tab: [{ product_categories: [], product_per_page: 8 }] }) },
  { type: "vi-product-tb-category-id", label: "Products by category (tabs)", group: "Shop", make: () => widget("vi-product-tb-category-id", { products_tab: [{ _id: uid(), title: "Category", product_categories: [] }] }) },
  { type: "contact-form", label: "Contact form", group: "Other", make: () => widget("contact-form") },
  { type: "slider_revolution", label: "Home banner slider", group: "Other", make: () => widget("slider_revolution") },
];

export const widgetLabel = (type?: string) => WIDGETS.find((w) => w.type === type)?.label ?? (type ? `${type} (imported)` : "Widget");

export type Preset = { key: string; label: string; description: string; make: () => El };

export const PRESETS: Preset[] = [
  {
    key: "text", label: "Heading and text", description: "A heading with a paragraph under it.",
    make: () => container({ tnsf: { padTop: 40, padBottom: 40 } }, [widget("heading", { title: "Section heading", header_size: "h2", size: "default" }), widget("text-editor", { editor: "<p>Write your text here.</p>" })]),
  },
  {
    key: "image-text", label: "Image and text", description: "Two columns: a picture beside a heading, text and button.",
    make: () =>
      container({ tnsf: { layout: "row", padTop: 40, padBottom: 40, gap: 32 } }, [
        container({ content_width: "full" }, [widget("image", { image: { url: "", alt: "" }, image_size: "full", align: "center" })], true),
        container({ content_width: "full" }, [widget("heading", { title: "Heading", header_size: "h2", size: "default" }), widget("text-editor", { editor: "<p>Write your text here.</p>" }), widget("button", { text: "Read more", link: { url: "#" }, size: "sm", align: "left" })], true),
      ]),
  },
  {
    key: "three", label: "Three columns", description: "Three boxes side by side, each with a picture, title and text.",
    make: () => container({ tnsf: { layout: "row", padTop: 40, padBottom: 40, gap: 24 } }, [0, 1, 2].map((i) => container({ content_width: "full" }, [widget("image-box", { image: { url: "" }, title_text: `Title ${i + 1}`, description_text: "A short description." })], true))),
  },
  {
    key: "banner", label: "Banner", description: "A coloured band with a centred heading, text and button.",
    make: () =>
      container({ content_width: "full", tnsf: { bg: "#003563", color: "#ffffff", align: "center", padTop: 80, padBottom: 80, padSide: 20 } }, [
        widget("heading", { title: "Banner heading", header_size: "h2", size: "default" }),
        widget("text-editor", { editor: "<p>A short line that supports the heading.</p>" }),
        widget("button", { text: "Learn more", link: { url: "#" }, size: "md", align: "center", tnsf: { btnBg: "#ffb41b", btnColor: "#121416" } }),
      ]),
  },
  {
    key: "cta", label: "Call to action", description: "A light box with a heading and a button.",
    make: () => container({ tnsf: { bg: "#f2f2f2", align: "center", padTop: 48, padBottom: 48, radius: 8 } }, [widget("heading", { title: "Ready to join us?", header_size: "h3", size: "default" }), widget("button", { text: "Get in touch", link: { url: "/contact/" }, size: "md", align: "center" })]),
  },
  {
    key: "products", label: "Product slider", description: "A heading and a row of products that moves by itself.",
    make: () => container({ tnsf: { padTop: 30, padBottom: 30 } }, [widget("heading", { title: "Best Selling", header_size: "h2", size: "default" }), widget("vi-product-c2-id", { product_categories: [] })]),
  },
  {
    key: "contact", label: "Contact form", description: "A heading and the contact form.",
    make: () => container({ tnsf: { padTop: 40, padBottom: 40 } }, [widget("heading", { title: "Get in touch", header_size: "h2", size: "default" }), widget("contact-form")]),
  },
  { key: "empty", label: "Empty section", description: "Start from nothing and add widgets yourself.", make: () => container({ tnsf: { padTop: 30, padBottom: 30 } }, []) },
];

// ------------------------------------------------------------------ tree helpers (all immutable)

export const find = (els: El[], id: string): El | null => {
  for (const e of els) {
    if (e.id === id) return e;
    const f = find(e.elements, id);
    if (f) return f;
  }
  return null;
};

export const update = (els: El[], id: string, fn: (e: El) => El): El[] => els.map((e) => (e.id === id ? fn(e) : { ...e, elements: update(e.elements, id, fn) }));
export const remove = (els: El[], id: string): El[] => els.filter((e) => e.id !== id).map((e) => ({ ...e, elements: remove(e.elements, id) }));

/** Moves an element one step up or down among its siblings. */
export const move = (els: El[], id: string, dir: -1 | 1): El[] => {
  const i = els.findIndex((e) => e.id === id);
  if (i >= 0) {
    const j = i + dir;
    if (j < 0 || j >= els.length) return els;
    const next = els.slice();
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  }
  return els.map((e) => ({ ...e, elements: move(e.elements, id, dir) }));
};

export const addChild = (els: El[], parentId: string | null, child: El, at?: number): El[] => {
  if (parentId === null) {
    const next = els.slice();
    next.splice(at ?? next.length, 0, child);
    return next;
  }
  return update(els, parentId, (p) => {
    const kids = p.elements.slice();
    kids.splice(at ?? kids.length, 0, child);
    return { ...p, elements: kids };
  });
};

/** A copy with new ids everywhere. */
export const clone = (el: El): El => ({ ...JSON.parse(JSON.stringify(el)), id: uid(), elements: el.elements.map(clone) });

export const countAll = (els: El[]): number => els.reduce((n, e) => n + 1 + countAll(e.elements), 0);

/** Short description of an element for the structure list. */
export const labelOf = (el: El): string => {
  if (el.elType === "widget") {
    const s = el.settings;
    const text = (s.title as string) || (s.title_text as string) || (s.text as string) || (typeof s.editor === "string" ? s.editor.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "") || (s.address as string) || "";
    return `${widgetLabel(el.widgetType)}${text ? ` — ${text.slice(0, 40)}` : ""}`;
  }
  if (el.elType === "container") {
    const base = el.settings?.tnsf?.layout === "row" ? `Columns (${el.elements.length})` : el.isInner ? "Block" : "Section";
    // Name a section after the first thing inside it, so a long page is easy to scan.
    const firstWidget = (list: El[]): El | undefined => {
      for (const k of list) {
        if (k.elType === "widget") return k;
        const f = firstWidget(k.elements);
        if (f) return f;
      }
      return undefined;
    };
    const w = firstWidget(el.elements);
    return w ? `${base}: ${labelOf(w).split(" — ")[0] === widgetLabel(w.widgetType) && labelOf(w).includes(" — ") ? labelOf(w).split(" — ")[1] : widgetLabel(w.widgetType)}` : base;
  }
  return el.elType === "column" ? "Column" : "Section";
};
