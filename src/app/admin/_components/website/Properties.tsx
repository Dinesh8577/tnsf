"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Checkbox, Collapse, Input, InputNumber, Select, Space, Switch, Typography } from "antd";
import { type ReactNode } from "react";
import type { El, Lookups } from "./types";
import { uid, widgetLabel } from "./blocks";
import { MediaField } from "./MediaPicker";
import { RichTextEditor } from "./RichTextEditor";

const { TextArea } = Input;

// ---------------------------------------------------------------- tiny path helpers over the settings object
const getPath = (o: any, path: string): any => path.split(".").reduce((v, k) => (v == null ? v : v[k]), o);
const setPath = (o: any, path: string, value: any): any => {
  const [head, ...rest] = path.split(".");
  const copy = Array.isArray(o) ? o.slice() : { ...(o ?? {}) };
  copy[head] = rest.length ? setPath(copy[head], rest.join("."), value) : value;
  return copy;
};

const Row = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 12, fontWeight: 600, color: "#444", marginBottom: 4 }}>{label}</div>
    {children}
    {hint && <div style={{ fontSize: 11, color: "#888", marginTop: 3 }}>{hint}</div>}
  </div>
);

type Change = (path: string, value: any) => void;

// ---------------------------------------------------------------- field editors

function LinkField({ value, onChange, lookups }: { value?: { url?: string; is_external?: string }; onChange: (v: any) => void; lookups: Lookups | null }) {
  const v = value ?? {};
  return (
    <div>
      <Input size="small" placeholder="https://… or /page-address/" value={v.url ?? ""} onChange={(e) => onChange({ ...v, url: e.target.value })} />
      {lookups && (
        <Select
          size="small"
          showSearch
          allowClear
          placeholder="…or pick one of your pages"
          style={{ width: "100%", marginTop: 6 }}
          optionFilterProp="label"
          value={undefined}
          options={lookups.pages.map((p) => ({ value: `/${p.slug}/`, label: p.title }))}
          onChange={(u) => u && onChange({ ...v, url: u })}
        />
      )}
      <Checkbox style={{ marginTop: 6 }} checked={Boolean(v.is_external)} onChange={(e) => onChange({ ...v, is_external: e.target.checked ? "on" : "" })}>Open in a new tab</Checkbox>
    </div>
  );
}

function CategoriesField({ value, onChange, lookups }: { value?: string[]; onChange: (v: string[]) => void; lookups: Lookups | null }) {
  return (
    <Select
      mode="multiple"
      size="small"
      style={{ width: "100%" }}
      placeholder="All products"
      value={value ?? []}
      options={(lookups?.categories ?? []).map((c) => ({ value: c.slug, label: c.name }))}
      onChange={onChange}
      optionFilterProp="label"
    />
  );
}

/** Editor for a list of rows (icon-list items, social icons, gallery images, tabs). */
function ListEditor({ items, render, make, onChange, addLabel }: { items: any[]; render: (item: any, set: (patch: any) => void) => ReactNode; make: () => any; onChange: (items: any[]) => void; addLabel: string }) {
  return (
    <div>
      {items.map((it, i) => (
        <div key={it._id ?? i} style={{ border: "1px solid #eee", borderRadius: 6, padding: 8, marginBottom: 8, background: "#fcfcfc" }}>
          {render(it, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}
          <Button size="small" type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }} onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</Button>
        </div>
      ))}
      <Button size="small" icon={<PlusOutlined />} onClick={() => onChange([...items, make()])}>{addLabel}</Button>
    </div>
  );
}

const ICONS = [
  ["fas fa-check", "Tick"], ["fas fa-star", "Star"], ["fas fa-book", "Book"], ["fas fa-phone", "Phone"], ["fas fa-envelope", "Envelope"], ["fas fa-map-marker-alt", "Location"],
  ["fas fa-users", "People"], ["fas fa-flask", "Flask"], ["fas fa-lightbulb", "Idea"], ["fas fa-graduation-cap", "Education"], ["fas fa-calendar-alt", "Calendar"], ["fas fa-download", "Download"],
  ["fab fa-facebook", "Facebook"], ["fab fa-x-twitter", "X (Twitter)"], ["fab fa-youtube", "YouTube"], ["fab fa-instagram", "Instagram"], ["fab fa-whatsapp", "WhatsApp"], ["fab fa-telegram", "Telegram"],
].map(([value, label]) => ({ value, label }));

const IconSelect = ({ value, onChange }: { value?: string; onChange: (v: string) => void }) => (
  <Select size="small" style={{ width: "100%" }} value={value} options={ICONS} onChange={onChange} showSearch optionFilterProp="label" />
);

// ---------------------------------------------------------------- widget forms

function WidgetForm({ el, set, many, lookups }: { el: El; set: Change; many: (pairs: [string, any][]) => void; lookups: Lookups | null }) {
  const s = el.settings;
  const g = (p: string) => getPath(s, p);
  switch (el.widgetType) {
    case "heading":
      return (
        <>
          <Row label="Heading text"><TextArea rows={2} value={g("title") ?? ""} onChange={(e) => set("title", e.target.value)} /></Row>
          <Row label="Size of heading">
            <Select size="small" style={{ width: "100%" }} value={g("header_size") ?? "h2"} onChange={(v) => set("header_size", v)} options={["h1", "h2", "h3", "h4", "h5", "h6"].map((h) => ({ value: h, label: h.toUpperCase() }))} />
          </Row>
          <Row label="Link (optional)"><LinkField value={g("link")} onChange={(v) => set("link", v)} lookups={lookups} /></Row>
        </>
      );
    case "text-editor":
      return <Row label="Text"><RichTextEditor value={g("editor") ?? ""} onChange={(v) => set("editor", v)} /></Row>;
    case "button":
      return (
        <>
          <Row label="Button text"><Input value={g("text") ?? ""} onChange={(e) => set("text", e.target.value)} /></Row>
          <Row label="Link"><LinkField value={g("link")} onChange={(v) => set("link", v)} lookups={lookups} /></Row>
          <Row label="Size"><Select size="small" style={{ width: "100%" }} value={g("size") ?? "sm"} onChange={(v) => set("size", v)} options={[["xs", "Extra small"], ["sm", "Small"], ["md", "Medium"], ["lg", "Large"], ["xl", "Extra large"]].map(([value, label]) => ({ value, label }))} /></Row>
          <Row label="Position"><Select size="small" style={{ width: "100%" }} value={g("align") ?? "left"} onChange={(v) => set("align", v)} options={[["left", "Left"], ["center", "Centre"], ["right", "Right"], ["justify", "Full width"]].map(([value, label]) => ({ value, label }))} /></Row>
          <Row label="Button colour" hint="Leave empty for the theme's blue."><ColorInput value={g("tnsf.btnBg")} onChange={(v) => set("tnsf.btnBg", v)} /></Row>
          <Row label="Button text colour"><ColorInput value={g("tnsf.btnColor")} onChange={(v) => set("tnsf.btnColor", v)} /></Row>
        </>
      );
    case "image":
      return (
        <>
          <Row label="Image"><MediaField value={g("image.url")} onChange={(v) => set("image.url", v)} /></Row>
          <Row label="Description of the picture (for screen readers)"><Input value={g("image.alt") ?? ""} onChange={(e) => set("image.alt", e.target.value)} /></Row>
          <Row label="Link (optional)">
            <LinkField value={g("link")} onChange={(v) => many([["link", v], ["link_to", v?.url ? "custom" : "none"]])} lookups={lookups} />
          </Row>
          <Row label="Position"><Select size="small" style={{ width: "100%" }} value={g("align") ?? "center"} onChange={(v) => set("align", v)} options={[["left", "Left"], ["center", "Centre"], ["right", "Right"]].map(([value, label]) => ({ value, label }))} /></Row>
        </>
      );
    case "image-box":
      return (
        <>
          <Row label="Image"><MediaField value={g("image.url")} onChange={(v) => set("image.url", v)} /></Row>
          <Row label="Title"><Input value={g("title_text") ?? ""} onChange={(e) => set("title_text", e.target.value)} /></Row>
          <Row label="Description"><TextArea rows={3} value={g("description_text") ?? ""} onChange={(e) => set("description_text", e.target.value)} /></Row>
          <Row label="Link (optional)"><LinkField value={g("link")} onChange={(v) => set("link", v)} lookups={lookups} /></Row>
        </>
      );
    case "icon-box":
      return (
        <>
          <Row label="Icon"><IconSelect value={g("selected_icon.value")} onChange={(v) => set("selected_icon.value", v)} /></Row>
          <Row label="Title"><Input value={g("title_text") ?? ""} onChange={(e) => set("title_text", e.target.value)} /></Row>
          <Row label="Description"><TextArea rows={3} value={g("description_text") ?? ""} onChange={(e) => set("description_text", e.target.value)} /></Row>
          <Row label="Link (optional)"><LinkField value={g("link")} onChange={(v) => set("link", v)} lookups={lookups} /></Row>
        </>
      );
    case "icon-list":
      return (
        <Row label="Items">
          <ListEditor
            items={g("icon_list") ?? []}
            addLabel="Add item"
            make={() => ({ _id: uid(), text: "New item", selected_icon: { value: "fas fa-check" } })}
            onChange={(v) => set("icon_list", v)}
            render={(it, patch) => (
              <>
                <Input size="small" value={it.text ?? ""} onChange={(e) => patch({ text: e.target.value })} style={{ marginBottom: 6 }} />
                <IconSelect value={it.selected_icon?.value} onChange={(v) => patch({ selected_icon: { value: v } })} />
              </>
            )}
          />
        </Row>
      );
    case "social-icons":
      return (
        <Row label="Icons">
          <ListEditor
            items={g("social_icon_list") ?? []}
            addLabel="Add icon"
            make={() => ({ _id: uid(), social_icon: { value: "fab fa-facebook" }, link: { url: "https://" } })}
            onChange={(v) => set("social_icon_list", v)}
            render={(it, patch) => (
              <>
                <IconSelect value={it.social_icon?.value} onChange={(v) => patch({ social_icon: { value: v } })} />
                <Input size="small" style={{ marginTop: 6 }} placeholder="https://…" value={it.link?.url ?? ""} onChange={(e) => patch({ link: { ...(it.link ?? {}), url: e.target.value, is_external: "on" } })} />
              </>
            )}
          />
        </Row>
      );
    case "image-carousel":
      return (
        <Row label="Pictures">
          <ListEditor
            items={g("carousel") ?? []}
            addLabel="Add picture"
            make={() => ({ id: 0, url: "" })}
            onChange={(v) => set("carousel", v)}
            render={(it, patch) => <MediaField value={it.url} onChange={(u) => patch({ url: u })} />}
          />
        </Row>
      );
    case "embedpress_pdf":
      return <Row label="PDF file"><MediaField accept="pdf" value={g("embedpress_pdf_Uploader.url")} onChange={(v) => set("embedpress_pdf_Uploader.url", v)} /></Row>;
    case "google_maps":
      return (
        <>
          <Row label="Address to show"><TextArea rows={2} value={g("address") ?? ""} onChange={(e) => set("address", e.target.value)} /></Row>
          <Row label="Zoom (1 = world, 20 = building)"><InputNumber size="small" min={1} max={20} value={g("zoom.size") ?? 12} onChange={(v) => set("zoom.size", v ?? 12)} /></Row>
        </>
      );
    case "spacer":
      return <Row label="Height (pixels)"><InputNumber size="small" min={0} max={600} value={g("space.size") ?? 40} onChange={(v) => set("space.size", v ?? 0)} /></Row>;
    case "vi-product-c2-id":
      return <Row label="Show products from" hint="Eight random products from these categories are shown, and change on each visit."><CategoriesField value={g("product_categories")} onChange={(v) => set("product_categories", v)} lookups={lookups} /></Row>;
    case "vi-product-v8-id": {
      const tab = (g("products_tab") ?? [{}])[0] ?? {};
      return (
        <>
          <Row label="Show products from"><CategoriesField value={tab.product_categories} onChange={(v) => set("products_tab", [{ ...tab, product_categories: v }])} lookups={lookups} /></Row>
          <Row label="How many products"><InputNumber size="small" min={1} max={24} value={tab.product_per_page ?? 8} onChange={(v) => set("products_tab", [{ ...tab, product_per_page: v ?? 8 }])} /></Row>
        </>
      );
    }
    case "vi-product-tb-category-id":
      return (
        <Row label="Tabs">
          <ListEditor
            items={g("products_tab") ?? []}
            addLabel="Add tab"
            make={() => ({ _id: uid(), title: "Category", product_categories: [] })}
            onChange={(v) => set("products_tab", v)}
            render={(it, patch) => (
              <>
                <Input size="small" value={it.title ?? ""} onChange={(e) => patch({ title: e.target.value })} style={{ marginBottom: 6 }} />
                <CategoriesField value={it.product_categories} onChange={(v) => patch({ product_categories: v })} lookups={lookups} />
                <Checkbox style={{ marginTop: 6 }} checked={it.is_active === "yes"} onChange={(e) => patch({ is_active: e.target.checked ? "yes" : "" })}>Open first</Checkbox>
              </>
            )}
          />
        </Row>
      );
    case "contact-form":
      return <Typography.Text type="secondary">Shows the contact form. Messages arrive in the admin portal.</Typography.Text>;
    case "slider_revolution":
      return <Typography.Text type="secondary">The home banner slider. Edit its pictures and words under “Menu & footer” in the side menu.</Typography.Text>;
    case "divider":
      return <Typography.Text type="secondary">A thin line between parts of the page.</Typography.Text>;
    default:
      return <Typography.Text type="secondary">This widget came from the old website and is kept exactly as it was. You can move or delete it, but not edit it here.</Typography.Text>;
  }
}

// ---------------------------------------------------------------- look & layout (any element)

const Num = ({ label, path, el, set, max = 400 }: { label: string; path: string; el: El; set: Change; max?: number }) => (
  <div style={{ flex: "1 1 45%" }}>
    <div style={{ fontSize: 11, color: "#666" }}>{label}</div>
    <InputNumber size="small" style={{ width: "100%" }} min={0} max={max} value={getPath(el.settings, path)} onChange={(v) => set(path, v ?? undefined)} />
  </div>
);

const ColorInput = ({ value, onChange }: { value?: string; onChange: (v: string | undefined) => void }) => (
  <Space size={6}>
    <input type="color" aria-label="Colour" value={/^#[0-9a-f]{6}$/i.test(value ?? "") ? value : "#ffffff"} onChange={(e) => onChange(e.target.value)} style={{ width: 40, height: 28, padding: 0, border: "1px solid #d9d9d9", borderRadius: 4 }} />
    <Input size="small" style={{ width: 100 }} placeholder="none" value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} />
    {value && <Button size="small" type="link" onClick={() => onChange(undefined)}>Clear</Button>}
  </Space>
);

function LookForm({ el, set }: { el: El; set: Change }) {
  const isBox = el.elType !== "widget";
  return (
    <>
      {isBox && (
        <>
          <Row label="Arrangement of what is inside">
            <Select size="small" style={{ width: "100%" }} value={getPath(el.settings, "tnsf.layout") ?? "stack"} onChange={(v) => set("tnsf.layout", v)} options={[{ value: "stack", label: "One under another" }, { value: "row", label: "Side by side (columns)" }]} />
          </Row>
          <Row label="Width of the content">
            <Select size="small" style={{ width: "100%" }} value={el.settings.content_width ?? "boxed"} onChange={(v) => set("content_width", v)} options={[{ value: "boxed", label: "Page width" }, { value: "full", label: "Full width" }]} />
          </Row>
        </>
      )}
      <Row label="Background colour"><ColorInput value={getPath(el.settings, "tnsf.bg")} onChange={(v) => set("tnsf.bg", v)} /></Row>
      <Row label="Text colour"><ColorInput value={getPath(el.settings, "tnsf.color")} onChange={(v) => set("tnsf.color", v)} /></Row>
      <Row label="Text alignment">
        <Select size="small" allowClear placeholder="Default" style={{ width: "100%" }} value={getPath(el.settings, "tnsf.align")} onChange={(v) => set("tnsf.align", v)} options={[["left", "Left"], ["center", "Centre"], ["right", "Right"], ["justify", "Justified"]].map(([value, label]) => ({ value, label }))} />
      </Row>
      <Row label="Spacing (pixels)">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Num label="Space above (inside)" path="tnsf.padTop" el={el} set={set} />
          <Num label="Space below (inside)" path="tnsf.padBottom" el={el} set={set} />
          <Num label="Space at the sides" path="tnsf.padSide" el={el} set={set} max={200} />
          <Num label="Margin above" path="tnsf.marginTop" el={el} set={set} />
          <Num label="Margin below" path="tnsf.marginBottom" el={el} set={set} />
          {isBox && <Num label="Gap between items" path="tnsf.gap" el={el} set={set} max={120} />}
          {isBox && <Num label="Minimum height" path="tnsf.minHeight" el={el} set={set} max={1200} />}
          <Num label="Rounded corners" path="tnsf.radius" el={el} set={set} max={80} />
        </div>
      </Row>
      <Row label="Hide on">
        <Space direction="vertical" size={2}>
          {(["desktop", "tablet", "mobile"] as const).map((d) => (
            <Switch key={d} size="small" checkedChildren={`${d}`} unCheckedChildren={`${d}`} checked={Boolean(el.settings[`hide_${d}`])} onChange={(on) => set(`hide_${d}`, on ? `hidden-${d}` : "")} />
          ))}
        </Space>
      </Row>
      <Row label="Link anchor (optional)" hint="Lets a menu link jump to this part of the page, e.g. “programs” for /page/#programs.">
        <Input size="small" placeholder="programs" value={el.settings._element_id ?? ""} onChange={(e) => set("_element_id", e.target.value.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60))} />
      </Row>
    </>
  );
}

/** Properties of the selected section or widget: its content, and how it looks. */
export default function Properties({ el, onSettings, lookups }: { el: El; onSettings: (next: Record<string, any>) => void; lookups: Lookups | null }) {
  const set: Change = (path, value) => onSettings(setPath(el.settings, path, value));
  const many = (pairs: [string, any][]) => onSettings(pairs.reduce((acc, [p, v]) => setPath(acc, p, v), el.settings));
  const isWidget = el.elType === "widget";
  return (
    <div>
      <div style={{ fontWeight: 700, marginBottom: 10, color: "#003563" }}>{isWidget ? widgetLabel(el.widgetType) : el.isInner ? "Block" : "Section"}</div>
      <Collapse
        ghost
        defaultActiveKey={isWidget ? ["content"] : ["look"]}
        items={[
          ...(isWidget ? [{ key: "content", label: "Content", children: <WidgetForm el={el} set={set} many={many} lookups={lookups} /> }] : []),
          { key: "look", label: isWidget ? "Spacing and look" : "Layout and look", children: <LookForm el={el} set={set} /> },
        ]}
      />
    </div>
  );
}
