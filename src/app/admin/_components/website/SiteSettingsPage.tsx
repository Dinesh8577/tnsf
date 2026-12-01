"use client";
import { DeleteOutlined, PlusOutlined, UndoOutlined } from "@ant-design/icons";
import { App, Alert, Button, Card, Input, Popconfirm, Select, Space, Spin, Switch, Typography } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useCmsLookups } from "@/app/admin/_components/website/queries";
import { SOCIAL_NETWORKS, type SiteSettings } from "@/lib/siteSettings";
import { api } from "@/app/admin/_lib/apiClient";
import { MenuTreeEditor } from "./MenuTreeEditor";

const { Title, Text } = Typography;
/** Edits what appears on every page: notice strip, top links, main menu, footer links, address and social icons. */
export default function SiteSettingsPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const settings = useQuery({ queryKey: ["cms", "settings"], queryFn: () => api<SiteSettings>("GET", "/api/cms/settings"), refetchOnMount: "always" });
  const pages = useCmsLookups().data?.pages ?? [];
  const saved = settings.data ?? null;
  const [draft, setDraft] = useState<SiteSettings | null>(null); // the edits not saved yet
  const data = draft ?? saved;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setDraft((d) => (d ?? saved) && { ...(d ?? saved)!, [k]: v });

  const done = (next: SiteSettings, text: string) => {
    qc.setQueryData(["cms", "settings"], next);
    setDraft(null);
    message.success(text);
  };
  const saveMutation = useMutation({
    mutationFn: (value: SiteSettings) => api<SiteSettings>("PUT", "/api/cms/settings", value),
    onSuccess: (next) => done(next, "Saved. The website now shows these changes."),
    onError: (e) => { message.error(e.message || "Could not save. Please try again."); },
  });
  const resetMutation = useMutation({
    mutationFn: () => api<SiteSettings>("DELETE", "/api/cms/settings"),
    onSuccess: (next) => done(next, "Restored the original banner, menu, footer and notice."),
    onError: (e) => { message.error(e.message || "Could not restore. Please try again."); },
  });
  const busy = saveMutation.isPending || resetMutation.isPending;
  const save = () => { if (data) saveMutation.mutate(data); };
  const reset = () => resetMutation.mutate();

  if (settings.error) return <Alert type="error" showIcon message="Could not open the settings" description={settings.error.message} action={<Button onClick={() => settings.refetch()}>Try again</Button>} />;
  if (!data) return <div style={{ display: "grid", placeItems: "center", padding: 60 }}><Spin /></div>;

  return (
    <div style={{ maxWidth: 980 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>Menu, footer and notice</Title>
          <Text type="secondary">These appear on every page. The home banner slides are on the Home page screen.</Text>
        </div>
        <Space>
          <Popconfirm title="Restore the original menu, footer and notice (and the home banner slides)?" description="Your changes here will be lost." okText="Restore" okButtonProps={{ danger: true }} onConfirm={reset}>
            <Button icon={<UndoOutlined />} disabled={busy}>Restore original</Button>
          </Popconfirm>
          <Button type="primary" onClick={save} loading={busy} disabled={!dirty}>Save changes</Button>
        </Space>
      </div>


      <Card title="Notice strip (scrolls above the header)" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          <label><Switch checked={data.marquee.enabled} onChange={(v) => set("marquee", { ...data.marquee, enabled: v })} /> <span style={{ marginLeft: 8 }}>Show the notice</span></label>
          <Input.TextArea aria-label="Notice text" rows={3} maxLength={600} showCount value={data.marquee.text} onChange={(e) => set("marquee", { ...data.marquee, text: e.target.value })} disabled={!data.marquee.enabled} />
        </Space>
      </Card>

      <Card title="Links beside the cart (top right)" style={{ marginBottom: 16 }}>
        {data.topLinks.map((l, i) => (
          <Space.Compact key={i} style={{ width: "100%", marginBottom: 6 }}>
            <Input aria-label="Text" style={{ width: "35%" }} value={l.label} maxLength={60} onChange={(e) => set("topLinks", data.topLinks.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
            <Input aria-label="Link" value={l.href} maxLength={500} onChange={(e) => set("topLinks", data.topLinks.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} />
            <Button aria-label="Remove" danger icon={<DeleteOutlined />} onClick={() => set("topLinks", data.topLinks.filter((_, k) => k !== i))} />
          </Space.Compact>
        ))}
        {data.topLinks.length < 8 && <Button icon={<PlusOutlined />} onClick={() => set("topLinks", [...data.topLinks, { label: "New link", href: "/" }])}>Add link</Button>}
      </Card>

      <Card title="Main menu" style={{ marginBottom: 16 }}>
        <Text type="secondary" style={{ display: "block", marginBottom: 10 }}>Choose “No page” for a heading that only opens a sub-menu.</Text>
        <MenuTreeEditor items={data.mainMenu} onChange={(v) => set("mainMenu", v)} pages={pages} />
      </Card>

      <Card title="Footer" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          <div>
            <Text strong>Links column</Text>
            <Space.Compact block style={{ margin: "6px 0 10px" }}>
              <Space.Addon>Title</Space.Addon>
              <Input aria-label="Links column title" value={data.footerLinksTitle} maxLength={60} onChange={(e) => set("footerLinksTitle", e.target.value)} />
            </Space.Compact>
            <MenuTreeEditor items={data.footerMenu} onChange={(v) => set("footerMenu", v)} pages={pages} />
          </div>
          <div>
            <Text strong>Contact column</Text>
            <Space.Compact block style={{ margin: "6px 0" }}>
              <Space.Addon>Title</Space.Addon>
              <Input aria-label="Contact column title" value={data.contactTitle} maxLength={60} onChange={(e) => set("contactTitle", e.target.value)} />
            </Space.Compact>
            <Input.TextArea aria-label="Address" rows={3} maxLength={400} showCount value={data.address} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div>
            <Text strong>Social icons</Text>
            {data.social.map((s, i) => (
              <Space.Compact key={i} style={{ width: "100%", marginTop: 6 }}>
                <Select aria-label="Network" style={{ width: 150 }} value={s.network} options={SOCIAL_NETWORKS.map((n) => ({ value: n, label: n[0].toUpperCase() + n.slice(1) }))} onChange={(v) => set("social", data.social.map((x, k) => (k === i ? { ...x, network: v } : x)))} />
                <Input aria-label="Link" placeholder="https://" value={s.href} maxLength={500} onChange={(e) => set("social", data.social.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} />
                <Button aria-label="Remove" danger icon={<DeleteOutlined />} onClick={() => set("social", data.social.filter((_, k) => k !== i))} />
              </Space.Compact>
            ))}
            {data.social.length < 10 && <div style={{ marginTop: 6 }}><Button icon={<PlusOutlined />} onClick={() => set("social", [...data.social, { network: "instagram", href: "https://" }])}>Add icon</Button></div>}
          </div>
          <div>
            <Text strong>Copyright name</Text>
            <Space.Compact block style={{ marginTop: 6 }}>
              <Space.Addon>Copyright ©</Space.Addon>
              <Input aria-label="Copyright name" value={data.copyrightName} maxLength={80} onChange={(e) => set("copyrightName", e.target.value)} />
            </Space.Compact>
          </div>
        </Space>
      </Card>

      <div style={{ position: "sticky", bottom: 0, background: "#fff", padding: "12px 0", borderTop: "1px solid #eee", display: "flex", justifyContent: "flex-end", gap: 8 }}>
        {dirty && <Text type="warning" style={{ alignSelf: "center" }}>You have unsaved changes.</Text>}
        <Button type="primary" onClick={save} loading={busy} disabled={!dirty}>Save changes</Button>
      </div>
    </div>
  );
}
