// Plain TypeScript (annotations only) so Node can also run it directly from scripts/ via type stripping.
import sanitizeHtml from "sanitize-html";

const SITE_HOSTS = /^https?:\/\/(www\.)?tnsf\.co\.in/i;
// WordPress media URLs become /uploads/... (served from local storage, see lib/storage.ts).
const MEDIA_URL = /^(?:https?:)?\/\/(?:www\.|demo\.)?tnsf\.co\.in\/wp-content\/uploads\//i;
/** https://tnsf.co.in/wp-content/uploads/2024/12/x.jpg  ->  /uploads/2024/12/x.jpg (other URLs are returned unchanged). */
export const localMedia = (url: string): string => (url && MEDIA_URL.test(url) ? url.replace(MEDIA_URL, "/uploads/") : url);
const IFRAME_HOSTS = ["www.youtube.com", "www.youtube-nocookie.com", "youtube.com", "tnsf.co.in", "maps.google.com", "www.google.com", "docs.google.com", "drive.google.com"];

// Pick the widest candidate from a srcset; fall back to src.
const bestImage = (attribs: Record<string, string>): string => {
  let best = attribs.src;
  if (attribs.srcset) {
    let max = 0;
    for (const part of attribs.srcset.split(",")) {
      const [url, w] = part.trim().split(/\s+/);
      const width = parseInt(w, 10) || 0;
      if (url && width > max) {
        max = width;
        best = url;
      }
    }
  }
  return localMedia(best);
};

const toRelative = (href: string | undefined): string | undefined => {
  if (!href) return href;
  if (MEDIA_URL.test(href)) return localMedia(href);
  if (SITE_HOSTS.test(href) && !/\/wp-content\//i.test(href)) return href.replace(SITE_HOSTS, "") || "/";
  return href;
};

const LEN = /^-?[\d.]+(px|em|rem|%)?(\s+-?[\d.]+(px|em|rem|%)?){0,3}$/;
/** Margins may also be `auto`: the rich-text editor centres a picture with `margin: 0 auto`. */
const MARGIN = /^(auto|-?[\d.]+(px|em|rem|%)?)(\s+(auto|-?[\d.]+(px|em|rem|%)?)){0,3}$/;

const TEXTY = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "strong", "em", "b", "i", "u", "blockquote", "a", "td", "th"]);

/** Strip Elementor/WordPress wrappers and inline styling, keeping semantic content. Also used to sanitise admin edits. */
export function cleanContent(html: string | undefined | null): string {
  if (!html) return "";
  // PDF Embedder iframes load through wp-admin; point them straight at the PDF so they survive the cutover.
  html = html.replace(/<iframe\b[^>]*\bsrc="[^"]*action=get_viewer[^"]*[?&;]file=([^"&#]+)[^"]*"[^>]*>\s*<\/iframe>/gi, (_m, file: string) => {
    let url = "";
    try {
      url = decodeURIComponent(file.replace(/&amp;/g, "&"));
    } catch {
      url = file;
    }
    url = localMedia(url);
    return `<iframe src="${url}" title="PDF" width="100%" height="700"></iframe>`;
  });
  const out = sanitizeHtml(html, {
    allowedTags: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "ul", "ol", "li", "a", "img", "strong", "b", "em", "i", "u", "s", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "iframe", "hr", "figure", "figcaption", "sup", "sub"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading", "style"],
      // the page editor's alignment and picture position (see allowedStyles)
      ...Object.fromEntries(["p", "h2", "h3", "h4", "h5", "h6", "li"].map((t) => [t, ["style"]])),
      iframe: ["src", "width", "height", "title", "allowfullscreen"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedStyles: {
      "*": { "text-align": [/^(left|right|center|justify)$/] },
      img: { float: [/^(left|right|none)$/], display: [/^(block|inline-block)$/], margin: [MARGIN], width: [LEN], "max-width": [LEN] },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: IFRAME_HOSTS,
    allowIframeRelativeUrls: true, // /uploads/... PDFs from local storage
    transformTags: {
      h1: "h2", // the page template renders the single <h1> from the page title
      iframe: (_tag: string, attribs: Record<string, string>) => ({ tagName: "iframe", attribs: { ...attribs, ...(attribs.src ? { src: localMedia(attribs.src) } : {}) } }),
      img: (_tag: string, attribs: Record<string, string>) => ({ tagName: "img", attribs: { src: bestImage(attribs), alt: attribs.alt || "", loading: "lazy", ...(attribs.style ? { style: attribs.style } : {}) } }),
      a: (_tag: string, attribs: Record<string, string>) => {
        const href = toRelative(attribs.href);
        const external = /^https?:\/\//i.test(href || "");
        return { tagName: "a", attribs: { ...(href ? { href } : {}), ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) } };
      },
    },
    exclusiveFilter: (frame) =>
      (TEXTY.has(frame.tag) && !frame.text.trim() && frame.mediaChildren.length === 0) ||
      // an iframe whose untrusted src was stripped would be a blank box: drop it
      (frame.tag === "iframe" && !frame.attribs.src),
    nonTextTags: ["style", "script", "textarea", "option", "noscript"],
  });
  return out
    .replace(/[ \t]{2,}/g, " ")
    .replace(/(<\/(?:p|li|ul|ol|h[1-6]|tr|td|th|table|tbody|thead|iframe|figure|blockquote)>)\s+(?=<)/g, "$1")
    .replace(/(<(?:ul|ol|table|tbody|thead|tr)>)\s+/g, "$1")
    .replace(/(\s*<br\s*\/?>\s*){3,}/g, "<br />")
    .trim();
}

/** Plain text of an HTML string. */
export const toText = (html: string | undefined | null): string =>
  sanitizeHtml(html || "", { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();

/**
 * Sanitiser for Elementor text widgets: keeps authored classes and a short list of inline styles (colour, size,
 * alignment, spacing) so the text looks as it was written, while removing scripts, handlers and unsafe URLs.
 */
export function cleanRich(html: string | undefined | null): string {
  if (!html) return "";
  return sanitizeHtml(html, {
    allowedTags: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "div", "span", "ul", "ol", "li", "a", "img", "strong", "b", "em", "i", "u", "small", "sup", "sub", "blockquote", "hr", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { "*": ["class", "style"], a: ["href", "target", "rel", "class", "style"], img: ["src", "alt", "width", "height", "class", "style"], td: ["colspan", "rowspan", "class", "style"], th: ["colspan", "rowspan", "class", "style"] },
    allowedStyles: {
      "*": {
        color: [/^[#\w(),.\s%-]+$/],
        "background-color": [/^[#\w(),.\s%-]+$/],
        "text-align": [/^(left|right|center|justify)$/],
        "font-size": [LEN],
        "font-weight": [/^\w+$/],
        "font-style": [/^\w+$/],
        "text-decoration": [/^[\w\s-]+$/],
        "line-height": [LEN],
        "letter-spacing": [LEN],
        margin: [MARGIN], "margin-top": [MARGIN], "margin-bottom": [MARGIN], "margin-left": [MARGIN], "margin-right": [MARGIN],
        // picture position from the rich-text editor
        float: [/^(left|right|none)$/], display: [/^(block|inline-block|inline)$/], "max-width": [LEN],
        padding: [LEN], "padding-top": [LEN], "padding-bottom": [LEN], "padding-left": [LEN], "padding-right": [LEN],
        width: [LEN], height: [LEN],
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      img: (_t: string, a: Record<string, string>) => ({ tagName: "img", attribs: { ...a, src: bestImage(a), loading: "lazy" } }),
      a: (_t: string, a: Record<string, string>) => {
        const href = toRelative(a.href);
        const external = /^https?:\/\//i.test(href || "");
        return { tagName: "a", attribs: { ...a, ...(href ? { href } : {}), ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) } };
      },
    },
  });
}
