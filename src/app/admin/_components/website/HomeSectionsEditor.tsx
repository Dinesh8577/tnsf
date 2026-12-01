"use client";
import { EyeOutlined, SaveOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Card, ColorPicker, Empty, Flex, Input, InputNumber, Radio, Skeleton, Tag, Typography } from "antd";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import type { HeroContent, SiteSettings } from "@/lib/siteSettings";
import { update } from "./blocks";
import { HeroSlidesFields } from "./HeroSlidesFields";
import type { El, PageFull } from "./types";

const { Text } = Typography;
const HOME = "wp-1804";
/** Product carousels on the landing page and the live design's settings (used when nothing is set). */
const CAROUSELS: Record<string, { label: string; count: number; perView: { d: number; t: number; m: number }; height: number }> = {
  "vi-product-c2-id": { label: "Product carousel", count: 8, perView: { d: 3, t: 2, m: 1 }, height: 260 },
  "vi-product-v8-id": { label: "Product carousel, two rows", count: 8, perView: { d: 4, t: 2, m: 1 }, height: 260 },
};
type Slider = { count?: number; perView?: { d?: number; t?: number; m?: number }; mode?: "dynamic" | "static"; cardHeight?: number; cardWidth?: number };

const walk = (el: El): El[] => [el, ...el.elements.flatMap(walk)];
const firstWidget = (el: El, test: (w: El) => boolean) => walk(el).find((e) => e.elType === "widget" && test(e));
const plain = (html: unknown) => String(html ?? "").replace(/<[^>]+>/g, "").trim();

const Field = ({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) => (
  <label style={{ display: "block", minWidth: 0, gridColumn: wide ? "1 / -1" : undefined }}>
    <div style={{ fontSize: 12, fontWeight: 600, color: "#444", marginBottom: 4 }}>{label}</div>
    {children}
    {hint && <div style={{ fontSize: 11, color: "#888", marginTop: 3 }}>{hint}</div>}
  </label>
);
const Grid = ({ children }: { children: ReactNode }) => <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>{children}</div>;

/** Settings of one product carousel: products, cards per screen size, moving or still, card size. */
function CarouselFields({ w, onEdit }: { w: El; onEdit: (id: string, fn: (e: El) => El) => void }) {
  const def = CAROUSELS[w.widgetType!];
  const o: Slider = w.settings.tnsf?.slider ?? {};
  const set = (patch: Slider) => onEdit(w.id, (e) => ({ ...e, settings: { ...e.settings, tnsf: { ...(e.settings.tnsf ?? {}), slider: { ...(e.settings.tnsf?.slider ?? {}), ...patch } } } }));
  const setView = (k: "d" | "t" | "m", v: number | null) => set({ perView: { ...(o.perView ?? {}), [k]: v ?? undefined } });
  const twoRows = w.widgetType === "vi-product-v8-id";
  return (
    <Grid>
      <Field label="Cards" hint="Moving: the carousel moves on its own (pauses on hover). Still: visitors use the arrows." wide>
        <Radio.Group optionType="button" buttonStyle="solid" value={o.mode ?? "dynamic"} onChange={(e) => set({ mode: e.target.value })} options={[{ value: "dynamic", label: "Moving (auto-scroll)" }, { value: "static", label: "Still" }]} />
      </Field>
      <Field label={twoRows ? "Products per row" : "Number of products"} hint="2 to 24">
        <InputNumber min={2} max={24} value={o.count ?? def.count} style={{ width: "100%" }} onChange={(v) => set({ count: v ?? undefined })} />
      </Field>
      <Field label="Cards side by side: computer" hint="1 to 6">
        <InputNumber min={1} max={6} value={o.perView?.d ?? def.perView.d} style={{ width: "100%" }} onChange={(v) => setView("d", v)} />
      </Field>
      <Field label="Cards side by side: tablet" hint="1 to 4">
        <InputNumber min={1} max={4} value={o.perView?.t ?? def.perView.t} style={{ width: "100%" }} onChange={(v) => setView("t", v)} />
      </Field>
      <Field label="Cards side by side: phone" hint="1 or 2">
        <InputNumber min={1} max={2} value={o.perView?.m ?? def.perView.m} style={{ width: "100%" }} onChange={(v) => setView("m", v)} />
      </Field>
      <Field label="Card picture height (px)" hint={`120 to 600. Empty: ${def.height}`}>
        <InputNumber min={120} max={600} value={o.cardHeight ?? null} placeholder={String(def.height)} style={{ width: "100%" }} onChange={(v) => set({ cardHeight: v ?? undefined })} />
      </Field>
      <Field label="Card width (px)" hint="120 to 600. Empty: fills its space">
        <InputNumber min={120} max={600} value={o.cardWidth ?? null} placeholder="Full" style={{ width: "100%" }} onChange={(v) => set({ cardWidth: v ?? undefined })} />
      </Field>
    </Grid>
  );
}

/**
 * The landing page: its banner slides, and for each section its title; the product carousels (Best Selling, Best Books)
 * also take a background colour and their carousel settings. The layout itself is fixed (enforced by the server, see
 * applyHomeEdits).
 */
export default function HomeSectionsEditor() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const page = useQuery({ queryKey: ["cms", "page", HOME], queryFn: () => api<PageFull>("GET", `/api/cms/pages/${HOME}`), staleTime: Infinity, gcTime: 0, refetchOnMount: "always", retry: false });
  const settings = useQuery({ queryKey: ["cms", "settings"], queryFn: () => api<SiteSettings>("GET", "/api/cms/settings"), refetchOnMount: "always" });
  const [draft, setDraft] = useState<El[] | null>(null);
  const [saved, setSaved] = useState("");
  const [slides, setSlides] = useState<HeroContent[] | null>(null); // unsaved banner edits; null = as stored
  useEffect(() => {
    if (!page.data) return;
    setDraft((page.data.elementor ?? []) as El[]);
    setSaved(JSON.stringify(page.data.elementor ?? []));
  }, [page.data]);
  const storedSlides = settings.data?.heroSlides ?? null;
  const layoutDirty = useMemo(() => draft !== null && JSON.stringify(draft) !== saved, [draft, saved]);
  const slidesDirty = slides !== null && JSON.stringify(slides) !== JSON.stringify(storedSlides);
  const dirty = layoutDirty || slidesDirty;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = useMutation({
    mutationFn: async () => {
      // The slides live in the site settings, the sections in the home page; each is saved only when it changed.
      if (slidesDirty && settings.data) await api<SiteSettings>("PUT", "/api/cms/settings", { ...settings.data, heroSlides: slides });
      return layoutDirty ? api<PageFull>("PUT", `/api/cms/pages/${page.data!.id}`, { elementor: draft }) : null;
    },
    onSuccess: async (p) => {
      if (p) { setDraft((p.elementor ?? []) as El[]); setSaved(JSON.stringify(p.elementor ?? [])); }
      if (slidesDirty) { await qc.invalidateQueries({ queryKey: ["cms", "settings"] }); setSlides(null); }
      message.success("Home page saved");
    },
    onError: (e) => { message.error(e.message || "Could not save the home page"); },
  });

  const loadError = page.error ?? settings.error;
  if (loadError) return <Alert type="error" showIcon message={loadError.message || "Could not load the home page"} action={<Button onClick={() => { void page.refetch(); void settings.refetch(); }}>Try again</Button>} />;
  if (!draft || !storedSlides) return <Skeleton active paragraph={{ rows: 8 }} />;

  const edit = (id: string, fn: (e: El) => El) => setDraft((d) => (d ? update(d, id, fn) : d));
  const sections = draft
    .map((el) => ({ el, heading: firstWidget(el, (w) => w.widgetType === "heading"), carousel: firstWidget(el, (w) => (w.widgetType ?? "") in CAROUSELS), isBanner: Boolean(firstWidget(el, (w) => w.widgetType === "slider_revolution")) }))
    .filter((s) => s.heading || s.carousel || s.isBanner);

  return (
    <div style={{ maxWidth: 1000 }}>
      <Flex align="center" gap={10} wrap style={{ marginBottom: 14 }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Home page</Typography.Title>
          <Text type="secondary">The layout stays as designed. Change the banner slides, the section titles and the product carousels.</Text>
        </div>
        {dirty && <Tag color="gold">Unsaved changes</Tag>}
        <Button icon={<EyeOutlined />} href="/" target="_blank">View home page</Button>
        <Button type="primary" icon={<SaveOutlined />} loading={save.isPending} disabled={!dirty} onClick={() => save.mutate()}>Save changes</Button>
      </Flex>
      {sections.length === 0 ? <Empty description="The home page has no sections to change." /> : sections.map(({ el, heading, carousel, isBanner }, i) => {
        const def = carousel ? CAROUSELS[carousel.widgetType!] : null;
        const bg: string | undefined = el.settings.tnsf?.bg;
        return (
          <Card key={el.id} size="small" style={{ marginBottom: 12 }} title={<Flex gap={8} align="center" wrap><Text strong>{i + 1}. {plain(heading?.settings.title) || (isBanner ? "Banner slides" : "Section")}</Text>{def && <Tag>{def.label}</Tag>}</Flex>}>
            <Flex vertical gap={16}>
              {isBanner && <HeroSlidesFields slides={slides ?? storedSlides} onChange={setSlides} />}
              {(heading || carousel) && (
                <Grid>
                  {heading && (
                    <Field label="Section title" wide={!carousel}>
                      <Input value={String(heading.settings.title ?? "")} maxLength={120} onChange={(e) => edit(heading.id, (w) => ({ ...w, settings: { ...w.settings, title: e.target.value } }))} />
                    </Field>
                  )}
                  {carousel && (
                    <Field label="Background colour" hint="Empty: as designed">
                      <ColorPicker allowClear showText value={bg || null} onChangeComplete={(c) => edit(el.id, (s) => ({ ...s, settings: { ...s.settings, tnsf: { ...(s.settings.tnsf ?? {}), bg: `#${c.toHex().slice(0, 6)}` } } }))} onClear={() => edit(el.id, (s) => ({ ...s, settings: { ...s.settings, tnsf: { ...(s.settings.tnsf ?? {}), bg: "" } } }))} />
                    </Field>
                  )}
                </Grid>
              )}
              {carousel && <CarouselFields w={carousel} onEdit={edit} />}
            </Flex>
          </Card>
        );
      })}
    </div>
  );
}
