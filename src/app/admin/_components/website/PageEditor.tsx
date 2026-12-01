"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ArrowDownOutlined, ArrowLeftOutlined, ArrowUpOutlined, CopyOutlined, DeleteOutlined, DesktopOutlined, EyeOutlined, HistoryOutlined,
  MobileOutlined, PlusOutlined, ReloadOutlined, SaveOutlined, SettingOutlined, TabletOutlined, UndoOutlined,
} from "@ant-design/icons";
import { Alert, App, Button, Card, Drawer, Dropdown, Empty, Form, Input, List, Modal, Select, Skeleton, Space, Switch, Tabs, Tag, Tooltip } from "antd";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCmsLookups } from "@/app/admin/_components/website/queries";
import { api } from "@/app/admin/_lib/apiClient";
import { type El, type PageFull } from "@/app/admin/_components/website/types";
import { PRESETS, WIDGETS, addChild, clone, countAll, find, labelOf, move, remove, uid, update } from "./blocks";
import Properties from "./Properties";
import { RichTextEditor } from "./RichTextEditor";

const MAX_UNDO = 40;

type Draft = { title: string; subtitle: string; html: string; slug: string; status: "published" | "draft"; template: string; seo: { title: string; description: string }; elementor: El[] };

const toDraft = (p: PageFull): Draft => ({ title: p.title, subtitle: p.subtitle ?? "", html: p.html ?? "", slug: p.slug, status: p.status, template: p.template || "default", seo: { title: p.seo?.title ?? "", description: p.seo?.description ?? "" }, elementor: (p.elementor ?? []) as El[] });

// ---------------------------------------------------------------- structure list

function Node({ el, depth, selected, onSelect, actions }: { el: El; depth: number; selected: string | null; onSelect: (id: string) => void; actions: (el: El) => React.ReactNode }) {
  const isBox = el.elType !== "widget";
  return (
    <>
      <div
        role="treeitem"
        aria-selected={selected === el.id}
        style={{
          display: "flex", alignItems: "center", gap: 4, padding: "3px 6px", marginLeft: depth * 14, borderRadius: 6, cursor: "pointer",
          background: selected === el.id ? "#e6f0fa" : "transparent", border: selected === el.id ? "1px solid #9cc2e5" : "1px solid transparent",
        }}
        onClick={() => onSelect(el.id)}
      >
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13, fontWeight: isBox ? 600 : 400 }} title={labelOf(el)}>
          {labelOf(el)}
        </span>
        <span onClick={(e) => e.stopPropagation()}>{actions(el)}</span>
      </div>
      {el.elements.map((k) => <Node key={k.id} el={k} depth={depth + 1} selected={selected} onSelect={onSelect} actions={actions} />)}
    </>
  );
}

// ---------------------------------------------------------------- editor

export default function PageEditor({ pageId }: { pageId: string }) {
  const { message, modal } = App.useApp();
  const [page, setPage] = useState<PageFull | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState("edit");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [nonce, setNonce] = useState(0);
  const [presetOpen, setPresetOpen] = useState<{ at: number } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const undo = useRef<El[][]>([]);

  // The page is read fresh every time the editor opens (no stale copy to edit), then held as the local draft.
  const pageQuery = useQuery({ queryKey: ["cms", "page", pageId], queryFn: () => api<PageFull>("GET", `/api/cms/pages/${pageId}`), staleTime: Infinity, gcTime: 0, refetchOnMount: "always", retry: false });
  const hydrated = useRef<PageFull | null>(null);
  useEffect(() => {
    const p = pageQuery.data;
    if (!p || p === hydrated.current) return;
    hydrated.current = p;
    setPage(p);
    const d = toDraft(p);
    setDraft(d);
    setSaved(JSON.stringify(d));
    undo.current = [];
  }, [pageQuery.data]);
  const error = pageQuery.error ? pageQuery.error.message || "Could not load the page" : "";
  const lookups = useCmsLookups().data ?? null;

  const dirty = useMemo(() => (draft ? JSON.stringify(draft) !== saved : false), [draft, saved]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** Every change to the layout goes through here so it can be undone. */
  const setLayout = useCallback((fn: (els: El[]) => El[]) => {
    setDraft((d) => {
      if (!d) return d;
      undo.current = [d.elementor, ...undo.current].slice(0, MAX_UNDO);
      return { ...d, elementor: fn(d.elementor) };
    });
  }, []);
  const undoLast = useCallback(() => {
    const prev = undo.current.shift();
    if (prev) setDraft((d) => (d ? { ...d, elementor: prev } : d));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        document.getElementById("cms-save")?.click();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        undoLast();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undoLast]);

  const sel = draft && selected ? find(draft.elementor, selected) : null;

  const saveMutation = useMutation({
    mutationFn: ({ body }: { body: Record<string, unknown>; publish?: boolean }) => api<PageFull>("PUT", `/api/cms/pages/${page!.id}`, body), // the real id: `pageId` may be the "wp-1804" shortcut
    onSuccess: (p, { publish }) => {
      setPage(p);
      const d = toDraft(p);
      setDraft(d);
      setSaved(JSON.stringify(d));
      setNonce((n) => n + 1);
      message.success(publish === true ? "Published" : "Saved");
    },
    onError: (e) => { message.error(e.message || "Could not save"); },
  });
  const saving = saveMutation.isPending;
  // A page without sections is a simple page: title, subtitle and content, edited with a form.
  const isSimple = (draft?.elementor.length ?? 0) === 0;
  const simplify = useMutation({
    mutationFn: () => api<PageFull>("POST", `/api/cms/pages/${page!.id}/simplify`),
    onSuccess: (p) => {
      setPage(p);
      const d = toDraft(p);
      setDraft(d);
      setSaved(JSON.stringify(d));
      setNonce((n) => n + 1);
      setSelected(null);
      message.success("Converted. The sections version is kept in History.");
    },
    onError: (e) => { message.error(e.message || "Could not convert the page"); },
  });
  function confirmSimplify() {
    modal.confirm({
      title: "Convert to a simple page?",
      content: "The text, pictures, links, lists, maps and PDFs are kept in reading order and become editable in one content box. Columns, spacing and colours are not kept, so the page will look plainer. The sections version is kept in History, so you can restore it.",
      okText: "Convert page",
      onOk: () => simplify.mutateAsync().catch(() => undefined),
    });
  }
  function save(publish?: boolean) {
    if (!draft) return;
    const common = { title: draft.title, slug: draft.slug, status: publish === undefined ? draft.status : publish ? "published" : "draft", seo: draft.seo };
    const body = isSimple ? { ...common, subtitle: draft.subtitle, html: draft.html } : { ...common, template: draft.template, elementor: draft.elementor };
    saveMutation.mutate({ body, publish });
  }

  function confirmDelete(el: El) {
    modal.confirm({
      title: `Delete this ${el.elType === "widget" ? "item" : "section"}?`,
      content: el.elements.length ? `It contains ${countAll(el.elements)} item(s), which will be deleted too. You can undo this with Ctrl+Z until you leave the page.` : "You can undo this with Ctrl+Z until you leave the page.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () => {
        setLayout((els) => remove(els, el.id));
        setSelected(null);
      },
    });
  }

  const addMenu = (parent: El) => ({
    items: [
      ...(["Basic", "Media", "Shop", "Other"] as const).map((g) => ({
        type: "group" as const,
        key: g,
        label: g,
        children: WIDGETS.filter((w) => w.group === g).map((w) => ({ key: `w:${w.type}`, label: w.label })),
      })),
      { type: "divider" as const },
      { key: "block", label: "A block (to group items)" },
    ],
    onClick: ({ key }: { key: string }) => {
      const child: El = key === "block" ? { id: uid(), elType: "container", isInner: true, settings: { content_width: "full" }, elements: [] } : WIDGETS.find((w) => `w:${w.type}` === key)!.make();
      setLayout((els) => addChild(els, parent.id, child));
      setSelected(child.id);
      setTab("edit");
    },
  });

  const rowActions = (el: El) => (
    <Space size={0}>
      <Tooltip title="Move up"><Button type="text" size="small" icon={<ArrowUpOutlined />} onClick={() => setLayout((els) => move(els, el.id, -1))} aria-label="Move up" /></Tooltip>
      <Tooltip title="Move down"><Button type="text" size="small" icon={<ArrowDownOutlined />} onClick={() => setLayout((els) => move(els, el.id, 1))} aria-label="Move down" /></Tooltip>
      {el.elType !== "widget" && (
        <Dropdown menu={addMenu(el)} trigger={["click"]}>
          <Tooltip title="Add inside"><Button type="text" size="small" icon={<PlusOutlined />} aria-label="Add inside" /></Tooltip>
        </Dropdown>
      )}
      <Tooltip title="Duplicate"><Button type="text" size="small" icon={<CopyOutlined />} aria-label="Duplicate" onClick={() => {
        const copy = clone(el);
        setLayout((els) => {
          const insert = (list: El[]): El[] => {
            const i = list.findIndex((x) => x.id === el.id);
            if (i >= 0) { const n = list.slice(); n.splice(i + 1, 0, copy); return n; }
            return list.map((x) => ({ ...x, elements: insert(x.elements) }));
          };
          return insert(els);
        });
        setSelected(copy.id);
      }} /></Tooltip>
      <Tooltip title="Delete"><Button type="text" size="small" danger icon={<DeleteOutlined />} aria-label="Delete" onClick={() => confirmDelete(el)} /></Tooltip>
    </Space>
  );

  if (error) return <Alert type="error" showIcon message={error} action={<Link href="/admin/website/pages">Back to pages</Link>} />;
  if (!page || !draft) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (page.isHome) return <Alert type="info" showIcon message="The home page's layout is fixed" description="Its section titles and how many products each carousel shows are changed on the Home page screen." action={<Link href="/admin/website/home"><Button type="primary">Open Home page</Button></Link>} />;

  const previewUrl = page.isHome ? `/?v=${nonce}` : `/${encodeURIComponent(page.slug)}/?preview=1&v=${nonce}`;
  const width = device === "desktop" ? "100%" : device === "tablet" ? 768 : 390;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <Link href="/admin/website/pages" aria-label="Back to pages"><Button icon={<ArrowLeftOutlined />} /></Link>
        {isSimple ? (
          <h1 style={{ margin: 0, fontSize: 20, flex: "0 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{draft.title || "Untitled page"}</h1>
        ) : (
          <Input
            size="large"
            style={{ flex: "1 1 260px", maxWidth: 520, fontWeight: 600 }}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            aria-label="Page title"
          />
        )}
        <Tag color={draft.status === "published" ? "green" : "orange"}>{draft.status === "published" ? "Published" : "Draft"}</Tag>
        {dirty && <Tag color="gold">Unsaved changes</Tag>}
        <span style={{ flex: 1 }} />
        {!isSimple && <Tooltip title="Undo the last change (Ctrl+Z)"><Button icon={<UndoOutlined />} onClick={undoLast} disabled={undo.current.length === 0}>Undo</Button></Tooltip>}
        <Button icon={<HistoryOutlined />} onClick={() => setHistoryOpen(true)}>History</Button>
        <Button icon={<SettingOutlined />} onClick={() => setSettingsOpen(true)}>Page settings</Button>
        <Button
          icon={<EyeOutlined />}
          href={page.isHome ? "/" : `/${encodeURIComponent(page.slug)}/${page.status === "draft" ? "?preview=1" : ""}`}
          target="_blank"
        >
          View page
        </Button>
        {draft.status === "draft" && !page.isHome ? (
          <Button onClick={() => save(true)} loading={saving}>Publish</Button>
        ) : null}
        <Button id="cms-save" type="primary" icon={<SaveOutlined />} loading={saving} onClick={() => save()} disabled={!dirty && !saving}>Save</Button>
      </div>

      {!isSimple && (
        page.layoutBlockers.length === 0 && !page.isHome ? (
          <Alert
            style={{ marginBottom: 14 }}
            type="info"
            showIcon
            message="This page is built from sections"
            description="Convert it to a simple page to edit it as a title, a subtitle and one content box with formatting, pictures and links."
            action={<Button type="primary" loading={simplify.isPending} disabled={dirty} title={dirty ? "Save your changes first" : undefined} onClick={confirmSimplify}>Convert to a simple page</Button>}
          />
        ) : (
          <Alert
            style={{ marginBottom: 14 }}
            type="info"
            showIcon
            message="This page keeps its sections"
            description={`It shows ${page.isHome ? "the banner and the shop sliders" : page.layoutBlockers.join(", ")}, which need the section editor.`}
          />
        )
      )}

      {isSimple ? (
        <SimplePageForm draft={draft} onChange={setDraft} />
      ) : (
      <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 360px) minmax(0, 1fr)", gap: 16, alignItems: "start" }} className="cms-editor-grid">
        <Card size="small" title="Page structure" extra={<Button size="small" type="primary" icon={<PlusOutlined />} onClick={() => setPresetOpen({ at: draft.elementor.length })}>Add section</Button>} styles={{ body: { padding: 8, maxHeight: "calc(100vh - 230px)", overflowY: "auto" } }}>
          <div role="tree" aria-label="Sections on this page">
            {draft.elementor.map((el) => <Node key={el.id} el={el} depth={0} selected={selected} onSelect={(id) => { setSelected(id); setTab("edit"); }} actions={rowActions} />)}
          </div>
        </Card>

        <Card size="small" styles={{ body: { padding: 0 } }}>
          <Tabs
            activeKey={tab}
            onChange={setTab}
            tabBarStyle={{ padding: "0 16px", marginBottom: 0 }}
            tabBarExtraContent={
              tab === "preview" ? (
                <Space>
                  <Space.Compact>
                    <Button size="small" type={device === "desktop" ? "primary" : "default"} icon={<DesktopOutlined />} onClick={() => setDevice("desktop")} aria-label="Desktop" />
                    <Button size="small" type={device === "tablet" ? "primary" : "default"} icon={<TabletOutlined />} onClick={() => setDevice("tablet")} aria-label="Tablet" />
                    <Button size="small" type={device === "mobile" ? "primary" : "default"} icon={<MobileOutlined />} onClick={() => setDevice("mobile")} aria-label="Phone" />
                  </Space.Compact>
                  <Button size="small" icon={<ReloadOutlined />} onClick={() => setNonce((n) => n + 1)}>Refresh</Button>
                </Space>
              ) : null
            }
            items={[
              {
                key: "edit",
                label: "Edit",
                children: (
                  <div style={{ padding: 16, maxHeight: "calc(100vh - 260px)", overflowY: "auto" }}>
                    {sel ? (
                      <Properties el={sel} lookups={lookups} onSettings={(next) => setLayout((els) => update(els, sel.id, (e) => ({ ...e, settings: next })))} />
                    ) : (
                      <Empty description="Choose a section or item on the left to edit it" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    )}
                  </div>
                ),
              },
              {
                key: "preview",
                label: "Preview",
                children: (
                  <div style={{ background: "#e9ecef", padding: 12 }}>
                    {dirty && <Alert style={{ marginBottom: 10 }} type="warning" showIcon message="The preview shows the last saved version. Save to see your latest changes." />}
                    <div style={{ margin: "0 auto", width, maxWidth: "100%", background: "#fff", boxShadow: "0 1px 6px rgba(0,0,0,.15)" }}>
                      <iframe key={`${previewUrl}-${device}`} src={previewUrl} title="Page preview" style={{ width: "100%", height: "calc(100vh - 330px)", minHeight: 480, border: 0, display: "block" }} />
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </div>
      )}

      <Modal open={presetOpen !== null} onCancel={() => setPresetOpen(null)} footer={null} title="Add a section" width={720}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                const el = p.make();
                const at = presetOpen?.at ?? draft.elementor.length;
                setLayout((els) => addChild(els, null, el, at));
                setSelected(el.id);
                setTab("edit");
                setPresetOpen(null);
              }}
              style={{ textAlign: "left", border: "1px solid #e1e1e1", borderRadius: 8, padding: 12, background: "#fff", cursor: "pointer" }}
            >
              <div style={{ fontWeight: 600, color: "#003563" }}>{p.label}</div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{p.description}</div>
            </button>
          ))}
        </div>
      </Modal>

      <Drawer open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Page settings" width={440}>
        <Form layout="vertical">
          <Form.Item label="Page address" extra={page.isHome ? "The home page address cannot be changed." : `The page opens at /${draft.slug}/`}>
            <Space.Compact block>
              <Space.Addon>/</Space.Addon>
              <Input aria-label="Page address" disabled={page.isHome} value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
            </Space.Compact>
          </Form.Item>
          <Form.Item label="Published" extra={page.isHome ? "The home page is always published." : "Drafts are hidden from visitors. You can still preview them here."}>
            <Switch disabled={page.isHome} checked={draft.status === "published"} onChange={(on) => setDraft({ ...draft, status: on ? "published" : "draft" })} />
          </Form.Item>
          {!isSimple && <Form.Item label="Page layout" extra="“Full width” puts the sections right under the menu with no title bar (like About Us).">
            <Select value={draft.template} onChange={(v) => setDraft({ ...draft, template: v })} options={[{ value: "default", label: "Standard (title bar, then content)" }, { value: "groser-template.php", label: "Full width (no title bar)" }]} />
          </Form.Item>}
          <Form.Item label="Title shown in search results" extra="Leave empty to use the page title.">
            <Input maxLength={160} value={draft.seo.title} onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, title: e.target.value } })} />
          </Form.Item>
          <Form.Item label="Description shown in search results">
            <Input.TextArea rows={3} maxLength={320} showCount value={draft.seo.description} onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, description: e.target.value } })} />
          </Form.Item>
          <Button type="primary" onClick={() => { setSettingsOpen(false); void save(); }}>Save settings</Button>
        </Form>
      </Drawer>

      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} pageId={page.id} dirty={dirty} onRestored={(p) => {
        setPage(p);
        const d = toDraft(p);
        setDraft(d);
        setSaved(JSON.stringify(d));
        setNonce((n) => n + 1);
        setHistoryOpen(false);
        message.success("Earlier version restored");
      }} />
    </div>
  );
}

/** A simple page: title, subtitle and the content, edited with the visual editor. */
function SimplePageForm({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  return (
    <Card size="small" style={{ maxWidth: 960 }}>
      <Form layout="vertical" component="div">
        <Form.Item label="Title" required validateStatus={draft.title.trim() ? undefined : "error"} help={draft.title.trim() ? "Shown in the title bar and the browser tab." : "Enter a title."}>
          <Input size="large" maxLength={160} value={draft.title} onChange={(e) => onChange({ ...draft, title: e.target.value })} />
        </Form.Item>
        <Form.Item label="Subtitle" extra="Optional. A short line shown above the content.">
          <Input maxLength={300} value={draft.subtitle} onChange={(e) => onChange({ ...draft, subtitle: e.target.value })} />
        </Form.Item>
        <Form.Item label="Content" extra="Headings, bold, italic, lists, alignment, links and pictures (click a picture to set its alignment and size).">
          <RichTextEditor value={draft.html} onChange={(html) => onChange({ ...draft, html })} minHeight={360} />
        </Form.Item>
      </Form>
    </Card>
  );
}

function HistoryDrawer({ open, onClose, pageId, dirty, onRestored }: { open: boolean; onClose: () => void; pageId: string; dirty: boolean; onRestored: (p: PageFull) => void }) {
  const { message, modal } = App.useApp();
  type Revision = { index: number; at: string; by: string; title: string; sections: number };
  const revisions = useQuery({ queryKey: ["cms", "revisions", pageId], queryFn: () => api<{ revisions: Revision[] }>("GET", `/api/cms/pages/${pageId}/revisions`), enabled: open, staleTime: 0, gcTime: 0 });
  const rows = revisions.data?.revisions ?? null;
  const restore = useMutation({
    mutationFn: (index: number) => api<PageFull>("POST", `/api/cms/pages/${pageId}/revisions`, { index }),
    onSuccess: (p) => onRestored(p),
    onError: (e) => { message.error(e.message || "Could not restore that version"); },
  });
  return (
    <Drawer open={open} onClose={onClose} title="Earlier versions" width={420}>
      {dirty && <Alert type="warning" showIcon style={{ marginBottom: 12 }} message="You have unsaved changes. Restoring an earlier version replaces them." />}
      {revisions.error ? <Alert type="error" showIcon message={revisions.error.message} /> : rows === null ? <Skeleton active /> : rows.length === 0 ? <Empty description="No earlier versions yet. One is kept each time you save." /> : (
        <List
          dataSource={rows}
          renderItem={(r) => (
            <List.Item actions={[
              <Button key="r" size="small" onClick={() => modal.confirm({
                title: "Restore this version?",
                content: "The page goes back to how it was then. The version you have now is kept in this list, so you can come back to it.",
                okText: "Restore",
                onOk: () => restore.mutateAsync(r.index).catch(() => undefined),
              })}>Restore</Button>,
            ]}>
              <List.Item.Meta title={new Date(r.at).toLocaleString("en-IN")} description={`${r.by} · ${r.sections} section(s) · “${r.title}”`} />
            </List.Item>
          )}
        />
      )}
    </Drawer>
  );
}
