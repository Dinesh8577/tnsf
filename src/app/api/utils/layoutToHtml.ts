// Turns a section layout (Elementor JSON) into plain page HTML, for "Convert to a simple page" in the website editor.
import { localMedia } from "./cleanContent";

type Link = { url?: string };
type Node = { elType?: string; widgetType?: string; settings?: Record<string, unknown>; elements?: Node[] };

/** Blocks that need the site's own code (shop sliders, the banner slider, the contact form): such a page stays a layout. */
const KEEP_AS_LAYOUT: Record<string, string> = {
  "slider_revolution": "the banner slider",
  "contact-form": "the contact form",
  "vi-product-tb-category-id": "a product category list",
  "vi-product-c2-id": "a product slider",
  "vi-product-v8-id": "a product slider",
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const str = (v: unknown) => (typeof v === "string" ? v : "");
const href = (l: unknown) => str((l as Link | undefined)?.url).trim();
const linked = (inner: string, l: unknown) => (href(l) ? `<a href="${esc(href(l))}">${inner}</a>` : inner);
const img = (url: string, alt = "") => `<img src="${esc(localMedia(url))}" alt="${esc(alt)}">`;

function widget(n: Node): string {
  const st = n.settings ?? {};
  switch (n.widgetType) {
    case "heading": {
      const level = /^h[2-6]$/.test(str(st.header_size)) ? str(st.header_size) : "h2"; // the page title is the only h1
      return `<${level}>${linked(str(st.title), st.link)}</${level}>`;
    }
    case "text-editor":
      return str(st.editor).includes("[contact-form-7") ? "" : str(st.editor);
    case "image": {
      const i = (st.image ?? {}) as { url?: string; alt?: string };
      if (!i.url) return "";
      const tag = img(i.url, i.alt);
      return `<p>${str(st.link_to) === "custom" ? linked(tag, st.link) : tag}</p>`;
    }
    case "button":
      return href(st.link) ? `<p><a href="${esc(href(st.link))}">${esc(str(st.text) || "Click here")}</a></p>` : "";
    case "divider":
      return "<hr>";
    case "icon-list": {
      const items = (st.icon_list as { text?: string; link?: Link }[] | undefined) ?? [];
      return items.length ? `<ul>${items.map((it) => `<li>${linked(esc(str(it.text)), it.link)}</li>`).join("")}</ul>` : "";
    }
    case "icon-box":
    case "image-box": {
      const i = (st.image ?? {}) as { url?: string; alt?: string };
      const parts = [
        n.widgetType === "image-box" && i.url ? `<p>${linked(img(i.url, i.alt), st.link)}</p>` : "",
        str(st.title_text) ? `<h3>${linked(esc(str(st.title_text)), st.link)}</h3>` : "",
        str(st.description_text) ? `<p>${esc(str(st.description_text))}</p>` : "",
      ];
      return parts.join("");
    }
    case "social-icons": {
      const items = (st.social_icon_list as { link?: Link }[] | undefined) ?? [];
      const links = items.map((it) => href(it.link)).filter(Boolean);
      return links.length ? `<ul>${links.map((u) => `<li><a href="${esc(u)}">${esc(u)}</a></li>`).join("")}</ul>` : "";
    }
    case "google_maps": {
      const q = encodeURIComponent(str(st.address));
      return q ? `<iframe src="https://maps.google.com/maps?q=${q}&amp;t=m&amp;z=10&amp;output=embed" title="${esc(str(st.address))}" width="100%" height="400"></iframe>` : "";
    }
    case "embedpress_pdf": {
      const u = str((st.embedpress_pdf_Uploader as Link | undefined)?.url);
      return u ? `<iframe src="${esc(localMedia(u))}" title="PDF" width="100%" height="700"></iframe>` : "";
    }
    case "image-carousel": {
      const imgs = ((st.carousel as { url?: string }[] | undefined) ?? []).filter((i) => i.url);
      return imgs.map((i) => `<p>${img(i.url!)}</p>`).join("");
    }
    default:
      return ""; // spacers and anything purely decorative
  }
}

/** The blocks in a layout that cannot become plain HTML, named for people ("a product slider"); empty when it converts. */
export function layoutBlockers(els: Node[] | null | undefined): string[] {
  const found = new Set<string>();
  const walk = (list: Node[]) => {
    for (const n of list) {
      if (n.elType === "widget" && n.widgetType && KEEP_AS_LAYOUT[n.widgetType]) found.add(KEEP_AS_LAYOUT[n.widgetType]);
      if (n.elType === "widget" && str(n.settings?.editor).includes("[contact-form-7")) found.add(KEEP_AS_LAYOUT["contact-form"]);
      walk(n.elements ?? []);
    }
  };
  walk(els ?? []);
  return [...found];
}

/** The page's text, pictures, links, lists, maps and PDFs in reading order (columns become one after another). */
export function layoutToHtml(els: Node[] | null | undefined): string {
  const walk = (list: Node[]): string => list.map((n) => (n.elType === "widget" ? widget(n) : walk(n.elements ?? []))).filter(Boolean).join("\n");
  return walk(els ?? []);
}
