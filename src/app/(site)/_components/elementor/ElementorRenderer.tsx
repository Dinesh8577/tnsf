import { existsSync } from "node:fs";
import path from "node:path";
import type { CSSProperties, ReactNode } from "react";
import { SiteService } from "@/app/api/services/siteService";
import { cleanRich, localMedia } from "@/app/api/utils/cleanContent";
import { thumb } from "@/app/(site)/_lib/thumb";
import type { ElementorElement, SiteCategoryDoc } from "@/types/site";
import Cf7Form from "../contact/Cf7Form";
import HomeHero from "../home/HomeHero";
import { ProductCard } from "../shared/ProductCard";
import ElementorAnimate from "./ElementorAnimate";
import ProductSlider from "./ProductSlider";
import ProductTabs, { type ProductTab } from "./ProductTabs";

/**
 * Renders a page's stored Elementor layout with the same markup and class names Elementor prints, so the page's own
 * generated CSS (already part of /theme/site.css) styles it exactly as on the current site. Supported: containers,
 * sections/columns and the heading, image, text-editor, button and spacer widgets, plus the theme's hero slider and
 * product widgets. Entrance animations are not reproduced (content is always visible).
 */
type Ctx = { categories: SiteCategoryDoc[] };

const s = (el: ElementorElement) => el.settings ?? {};
const str = (v: unknown) => (typeof v === "string" ? v : "");
type Link = { url?: string; is_external?: string; nofollow?: string };

/** Only web, mail, phone and on-site addresses are ever linked: a `javascript:` or `data:` address becomes "#". */
const safeHref = (u: string) => {
  const href = localMedia(u).replace(/^https?:\/\/(www\.)?tnsf\.co\.in/i, "") || "/";
  return /^(https?:|mailto:|tel:|\/|#)/i.test(href.trim()) ? href.trim() : "#";
};
const linkProps = (l?: Link) => (l?.url ? { href: safeHref(l.url), ...(l.is_external ? { target: "_blank", rel: `noopener noreferrer${l.nofollow ? " nofollow" : ""}` } : {}) } : null);

/** Colours the editor may set: hex, rgb(a) or a theme variable. Anything else is dropped. */
const COLOR_RE = /^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+)\s*)?\)|var\(--[a-z0-9-]{1,40}\))$/i;
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined);

/** Button colours chosen in the editor (`tnsf.btnBg` / `tnsf.btnColor`). */
function buttonStyle(el: ElementorElement): CSSProperties | undefined {
  const t = s(el).tnsf as Record<string, unknown> | undefined;
  const css: CSSProperties = {};
  if (typeof t?.btnBg === "string" && COLOR_RE.test(t.btnBg)) css.backgroundColor = t.btnBg;
  if (typeof t?.btnColor === "string" && COLOR_RE.test(t.btnColor)) css.color = t.btnColor;
  return Object.keys(css).length ? css : undefined;
}

/** Look settings made in the website editor (`settings.tnsf`), turned into inline style. Imported pages never have them. */
function editorStyle(el: ElementorElement): CSSProperties | undefined {
  const t = s(el).tnsf as Record<string, unknown> | undefined;
  if (!t || typeof t !== "object") return undefined;
  const css: CSSProperties = {};
  if (typeof t.bg === "string" && COLOR_RE.test(t.bg)) css.backgroundColor = t.bg;
  if (typeof t.color === "string" && COLOR_RE.test(t.color)) {
    css.color = t.color;
    (css as Record<string, unknown>)["--tnsf-color"] = t.color; // headings and text inside follow it
  }
  if (["left", "center", "right", "justify"].includes(String(t.align))) css.textAlign = t.align as CSSProperties["textAlign"];
  const pt = num(t.padTop, 0, 400), pb = num(t.padBottom, 0, 400), pl = num(t.padSide, 0, 200);
  if (pt !== undefined) css.paddingTop = pt;
  if (pb !== undefined) css.paddingBottom = pb;
  if (pl !== undefined) { css.paddingLeft = pl; css.paddingRight = pl; }
  const mt = num(t.marginTop, 0, 400), mb = num(t.marginBottom, 0, 400);
  if (mt !== undefined) css.marginTop = mt;
  if (mb !== undefined) css.marginBottom = mb;
  const mh = num(t.minHeight, 0, 1200);
  if (mh !== undefined && mh > 0) css.minHeight = mh;
  const r = num(t.radius, 0, 80);
  if (r !== undefined && r > 0) css.borderRadius = r;
  const g = num(t.gap, 0, 120);
  if (g !== undefined) css.gap = g;
  return Object.keys(css).length ? css : undefined;
}

/** id, extra classes and the entrance-animation hooks Elementor puts on every element. */
function common(el: ElementorElement, base: string) {
  const st = s(el);
  const anim = str(st.animation) || str(st._animation);
  const delay = Number(st.animation_delay ?? st._animation_delay) || 0;
  const on = anim && anim !== "none";
  const hidden = ["desktop", "tablet", "mobile"].filter((d) => st[`hide_${d}`]).map((d) => `elementor-hidden-${d}`);
  const width = el.elType === "widget" && str(st._element_width) ? `elementor-widget__width-${str(st._element_width)}` : "";
  const row = (st.tnsf as { layout?: string } | undefined)?.layout === "row" ? "tnsf-row" : "";
  const cls = [base, width, row, ...hidden, str(st.css_classes), on ? "elementor-invisible" : ""].filter(Boolean).join(" ");
  const style = editorStyle(el);
  return {
    ...(str(st._element_id) && /^[A-Za-z][\w-]{0,60}$/.test(str(st._element_id)) ? { id: str(st._element_id) } : {}),
    ...(style ? { style } : {}),
    className: cls,
    "data-id": el.id,
    ...(on ? { "data-settings": JSON.stringify({ animation: anim, ...(delay ? { animation_delay: delay } : {}) }) } : {}),
  };
}
const iconClass = (v: unknown) => (v && typeof v === "object" && typeof (v as { value?: unknown }).value === "string" ? (v as { value: string }).value : "");

/**
 * A product carousel's settings from the admin's Home page (`settings.tnsf.slider`), bounded; anything not set keeps the
 * live design (`d`).
 */
function carousel(el: ElementorElement, d: { count: number; perView: { d: number; t: number; m: number } }) {
  const o = ((s(el).tnsf as { slider?: Record<string, unknown> } | undefined)?.slider ?? {}) as Record<string, unknown>;
  const pv = (o.perView ?? {}) as Record<string, unknown>;
  return {
    count: num(o.count, 2, 24) ?? d.count,
    perView: { d: num(pv.d, 1, 6) ?? d.perView.d, t: num(pv.t, 1, 4) ?? d.perView.t, m: num(pv.m, 1, 2) ?? d.perView.m },
    autoplay: o.mode !== "static",
    cardHeight: num(o.cardHeight, 120, 600),
    cardWidth: num(o.cardWidth, 120, 600),
  };
}

async function Widget({ el, ctx }: { el: ElementorElement; ctx: Ctx }): Promise<ReactNode> {
  const st = s(el);
  const type = el.widgetType ?? "";
  const wrap = (inner: ReactNode) => (
    <div {...common(el, `elementor-element elementor-element-${el.id} elementor-widget elementor-widget-${type}${str(st.align) && ["button", "image"].includes(type) ? ` elementor-align-${str(st.align)}` : ""}${str(st.align) && type === "social-icons" ? ` e-grid-align-${str(st.align)}` : ""}${type === "social-icons" ? ` elementor-shape-${str(st.shape) || "rounded"} elementor-grid-${str(st.columns) || "0"}` : ""}`)} data-element_type="widget" data-widget_type={`${type}.default`}>
      <div className="elementor-widget-container">{inner}</div>
    </div>
  );

  switch (type) {
    case "heading": {
      const Tag = (str(st.header_size) || "h2") as "h1";
      const size = str(st.size) || "default";
      const link = linkProps(st.link as Link);
      // Elementor headings may carry inline HTML (<b>, <br>, links), so the title is sanitised markup, not plain text.
      const html = { __html: cleanRich(str(st.title)) };
      const title = link ? (
        <Tag className={`elementor-heading-title elementor-size-${size}`}><a {...link} dangerouslySetInnerHTML={html} /></Tag>
      ) : (
        <Tag className={`elementor-heading-title elementor-size-${size}`} dangerouslySetInnerHTML={html} />
      );
      return wrap(title);
    }
    case "image": {
      const img = (st.image ?? {}) as { url?: string; id?: string | number; alt?: string };
      if (!img.url) return wrap(null);
      const size = str(st.image_size) || "full";
      // "thumbnail" is the 150x150 file WordPress cut for the image; other sizes are not guessed.
      const small = size === "thumbnail" ? thumb(localMedia(img.url), "150x150") : undefined;
      const tag = <img src={small && small !== localMedia(img.url) ? small : localMedia(img.url)} {...(small && small !== localMedia(img.url) ? { width: 150, height: 150 } : {})} className={`attachment-${size} size-${size}${img.id ? ` wp-image-${img.id}` : ""}`} alt={img.alt || ""} loading="lazy" />;
      const link = str(st.link_to) === "custom" ? linkProps(st.link as Link) : null;
      return wrap(link ? <a {...link}>{tag}</a> : tag);
    }
    case "text-editor": {
      // [contact-form-7 ...] shortcodes become the real contact form; the text around them stays as written.
      const parts = str(st.editor).split(/\[contact-form-7[^\]]*\]/);
      if (parts.length === 1) return wrap(<div dangerouslySetInnerHTML={{ __html: cleanRich(parts[0]) }} />);
      return wrap(
        <div className="elementor-widget-text-editor-content">
          {parts.map((html, i) => (
            <span key={i} style={{ display: "contents" }}>
              <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: cleanRich(html) }} />
              {i < parts.length - 1 && <Cf7Form />}
            </span>
          ))}
        </div>
      );
    }
    case "button": {
      const link = linkProps(st.link as Link);
      const ic = iconClass(st.selected_icon);
      const align = str(st.icon_align) || "left";
      const icon = ic ? <span className={`elementor-button-icon elementor-align-icon-${align}`}><i aria-hidden="true" className={ic} /></span> : null;
      const text = <span className="elementor-button-text">{str(st.text) || "Click here"}</span>;
      const inner = <span className="elementor-button-content-wrapper">{align === "right" ? <>{text}{icon}</> : <>{icon}{text}</>}</span>;
      return wrap(
        <div className="elementor-button-wrapper">
          <a style={buttonStyle(el)} className={`elementor-button elementor-button-link elementor-size-${str(st.size) || "sm"}${str(st.button_type) ? ` elementor-button-${str(st.button_type)}` : ""}`} href={link?.href ?? "#"} {...(link?.target ? { target: link.target, rel: link.rel } : {})}>{inner}</a>
        </div>
      );
    }
    case "spacer":
      {
      const size = num((st.space as { size?: number } | undefined)?.size, 0, 600);
      return wrap(<div className="elementor-spacer"><div className="elementor-spacer-inner" style={size !== undefined ? { height: size } : undefined} /></div>);
    }
    case "contact-form":
      return wrap(<Cf7Form />);
    case "divider":
      return wrap(<div className="elementor-divider"><span className="elementor-divider-separator" /></div>);
    case "icon-list": {
      const items = (st.icon_list as { _id?: string; text?: string; link?: Link; selected_icon?: unknown }[]) ?? [];
      return wrap(
        <ul className="elementor-icon-list-items">
          {items.map((it, i) => {
            const link = linkProps(it.link);
            const ic = iconClass(it.selected_icon);
            const body = (
              <>
                {ic && <span className="elementor-icon-list-icon"><i aria-hidden="true" className={ic} /></span>}
                <span className="elementor-icon-list-text">{it.text}</span>
              </>
            );
            return <li key={it._id ?? i} className={`elementor-icon-list-item${it._id ? ` elementor-repeater-item-${it._id}` : ""}`}>{link ? <a {...link}>{body}</a> : body}</li>;
          })}
        </ul>
      );
    }
    case "icon-box":
    case "image-box": {
      const isImg = type === "image-box";
      const link = linkProps(st.link as Link);
      const img = (st.image ?? {}) as { url?: string; alt?: string };
      const ic = iconClass(st.selected_icon);
      const pre = isImg ? "elementor-image-box" : "elementor-icon-box";
      const tag = img.url ? <img src={localMedia(img.url)} alt={img.alt || ""} loading="lazy" /> : null;
      const media = isImg
        ? tag && <figure className="elementor-image-box-img">{link ? <a {...link}>{tag}</a> : tag}</figure>
        : ic && <div className="elementor-icon-box-icon">{link ? <a className="elementor-icon" {...link}><i aria-hidden="true" className={ic} /></a> : <span className="elementor-icon"><i aria-hidden="true" className={ic} /></span>}</div>;
      const title = str(st.title_text);
      return wrap(
        <div className={`${pre}-wrapper`}>
          {media}
          <div className={`${pre}-content`}>
            {title && <h3 className={`${pre}-title`}>{link ? <a {...link}>{title}</a> : <span>{title}</span>}</h3>}
            {str(st.description_text) && <p className={`${pre}-description`}>{str(st.description_text)}</p>}
          </div>
        </div>
      );
    }
    case "social-icons": {
      const items = (st.social_icon_list as { _id?: string; social_icon?: unknown; link?: Link }[]) ?? [];
      return wrap(
        <div className="elementor-social-icons-wrapper elementor-grid" role="list">
          {items.map((it, i) => {
            const ic = iconClass(it.social_icon);
            const name = ic.replace(/^fa[a-z]? fa-/, "").replace(/^fa-/, "");
            const link = linkProps(it.link);
            return (
              <span key={it._id ?? i} className="elementor-grid-item" role="listitem">
                <a className={`elementor-icon elementor-social-icon elementor-social-icon-${name}${it._id ? ` elementor-repeater-item-${it._id}` : ""}`} {...(link ?? {})}>
                  <span className="elementor-screen-only">{name}</span>
                  <i className={ic} aria-hidden="true" />
                </a>
              </span>
            );
          })}
        </div>
      );
    }
    case "google_maps": {
      const q = encodeURIComponent(str(st.address));
      const zoom = Number((st.zoom as { size?: number } | undefined)?.size) || 10;
      return wrap(
        <div className="elementor-custom-embed">
          <iframe loading="lazy" title={str(st.address) || "Map"} src={`https://maps.google.com/maps?q=${q}&t=m&z=${zoom}&output=embed&iwloc=near`} aria-label={str(st.address)} />
        </div>
      );
    }
    case "embedpress_pdf": {
      const url = str((st.embedpress_pdf_Uploader as { url?: string } | undefined)?.url);
      if (!url) return wrap(null);
      return wrap(<div className="embedpress-document-embed"><iframe title="PDF" src={localMedia(url)} style={{ width: "100%", height: 600, border: 0 }} loading="lazy" /></div>);
    }
    case "image-carousel": {
      const imgs = (st.carousel as { id?: number; url?: string }[]) ?? [];
      return wrap(
        <div className="elementor-image-carousel-wrapper" style={{ display: "flex", flexWrap: "wrap", gap: 15, justifyContent: "center" }}>
          {imgs.filter((i) => i.url).map((i, n) => (
            <figure key={n} className="swiper-slide-inner" style={{ margin: 0, flex: "0 1 calc(25% - 15px)", minWidth: 140 }}><img className="swiper-slide-image" src={localMedia(i.url!)} alt="" loading="lazy" style={{ width: "100%", height: "auto" }} /></figure>
          ))}
        </div>
      );
    }
    case "slider_revolution":
      return wrap(<div className="wp-block-themepunch-revslider"><HomeHero /></div>);
    case "vi-product-tb-category-id": {
      const defs = (st.products_tab as { _id?: string; title?: string; is_active?: string; product_categories?: string[] }[]) ?? [];
      const tabs: ProductTab[] = [];
      for (const [i, d] of defs.entries()) {
        const products = await SiteService.productsInCategories(d.product_categories ?? [], 12);
        tabs.push({
          id: d._id ?? String(i),
          title: d.title ?? "",
          active: d.is_active === "yes",
          products,
          thumbs: Object.fromEntries(products.flatMap((p) => { const t = thumb(p.images[0]?.src, "160x160"); return t ? [[p.slug, t]] : []; })),
        });
      }
      const bg = (st.category_bg as { url?: string } | undefined)?.url;
      return wrap(<ProductTabs tabs={tabs} background={bg ? localMedia(bg) : undefined} />);
    }
    case "vi-product-c2-id": {
      const c = carousel(el, { count: 8, perView: { d: 3, t: 2, m: 1 } });
      const products = await SiteService.randomProducts({ categories: (st.product_categories as string[]) ?? [], limit: c.count });
      return wrap(
        <div className="gr-product-store-content-2">
          <ProductSlider label="Best selling products" perView={c.perView} autoplay={c.autoplay} cardHeight={c.cardHeight} cardWidth={c.cardWidth}>
            {products.map((p) => (<div key={p.slug} className="gr-slider-item"><ProductCard p={p} categories={ctx.categories} /></div>))}
          </ProductSlider>
        </div>
      );
    }
    case "vi-product-v8-id": {
      const first = ((st.products_tab as { product_per_page?: number; product_categories?: string[] }[]) ?? [])[0] ?? {};
      // Two rows that slide: twice the page's product count, so there is more than one view to slide through.
      const c = carousel(el, { count: first.product_per_page || 8, perView: { d: 4, t: 2, m: 1 } });
      const products = await SiteService.randomProducts({ categories: first.product_categories, limit: 2 * c.count });
      return wrap(
        <section className="gr-product-store-section-3" style={{ padding: "15px 0" }}><div className="container" style={{ maxWidth: "none", margin: 0 }}><div className="gr-product-store-content-3">
          <ProductSlider label="Best books" perView={c.perView} rows={2} autoplay={c.autoplay} cardHeight={c.cardHeight} cardWidth={c.cardWidth}>
            {products.map((p) => (
              <div key={p.slug} className="gr-slider-item">
                <ProductCard p={p} categories={ctx.categories} imageSrc={thumb(p.images[0]?.src, "183x194")} imageSize={[183, 194]} />
              </div>
            ))}
          </ProductSlider>
        </div></div></section>
      );
    }
    default:
      return null; // widget types the site does not use on migrated pages
  }
}

async function Element({ el, ctx }: { el: ElementorElement; ctx: Ctx }): Promise<ReactNode> {
  const kids = el.elements ?? [];

  if (el.elType === "widget") return <Widget el={el} ctx={ctx} />;

  if (el.elType === "container") {
    const boxed = str(s(el).content_width) !== "full";
    const cls = ["elementor-element", `elementor-element-${el.id}`, boxed ? "e-con-boxed" : "e-con-full", "e-flex", "e-con", el.isInner ? "e-child" : "e-parent"].join(" ");
    return (
      <div {...common(el, cls)} data-element_type="container">
        {boxed ? <div className="e-con-inner">{kids.map((k) => <Element key={k.id} el={k} ctx={ctx} />)}</div> : kids.map((k) => <Element key={k.id} el={k} ctx={ctx} />)}
      </div>
    );
  }

  if (el.elType === "section") {
    const layout = str(s(el).layout) || "boxed";
    const cls = ["elementor-section", el.isInner ? "elementor-inner-section" : "elementor-top-section", "elementor-element", `elementor-element-${el.id}`, `elementor-section-${layout}`, "elementor-section-height-default"].join(" ");
    const gap = str(s(el).gap) || "default";
    return (
      <section {...common(el, cls)} data-element_type="section">
        <div className={`elementor-container elementor-column-gap-${gap}`}>{kids.map((k) => <Element key={k.id} el={k} ctx={ctx} />)}</div>
      </section>
    );
  }

  // column
  const size = Number(s(el)._column_size) || 100;
  return (
    <div {...common(el, `elementor-column elementor-col-${size} ${el.isInner ? "elementor-inner-column" : "elementor-top-column"} elementor-element elementor-element-${el.id}`)} data-element_type="column">
      <div className="elementor-widget-wrap elementor-element-populated">{kids.map((k) => <Element key={k.id} el={k} ctx={ctx} />)}</div>
    </div>
  );
}

/**
 * `pageId` is the WordPress id of the page; its own style block is linked from /theme/elementor/. `inner` prints the
 * layout the way the theme's standard page template does (just `.elementor`, without the full-width builder wrapper).
 */
export default async function ElementorRenderer({ pageId, elements, inner = false }: { pageId: number; elements: ElementorElement[]; inner?: boolean }) {
  const categories = await SiteService.getCategories();
  const ctx: Ctx = { categories };
  // Pages built in the website editor have no captured Elementor stylesheet; they get the basic kit styles instead.
  const hasPageCss = existsSync(path.join(process.cwd(), "public", "theme", "elementor", `page-${pageId}.css`));
  const body = (
    <div className={`elementor elementor-${pageId}${hasPageCss ? "" : " tnsf-built"}`} data-elementor-type="wp-page" data-elementor-id={pageId}>
      {elements.map((el) => <Element key={el.id} el={el} ctx={ctx} />)}
    </div>
  );
  return (
    <>
      {hasPageCss && <link rel="stylesheet" href={`/theme/elementor/page-${pageId}.css`} precedence="default" />}
      <ElementorAnimate />
      {inner ? body : <div id="elementor_page_builder">{body}</div>}
    </>
  );
}
