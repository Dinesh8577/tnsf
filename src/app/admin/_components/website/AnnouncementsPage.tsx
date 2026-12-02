"use client";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, App, Button, DatePicker, Drawer, Flex, Form, Input, Popconfirm, Radio, Space, Spin, Switch, Table, Tag } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { api } from "@/app/admin/_lib/apiClient";
import { MediaField } from "./MediaPicker";

type Layout = "image-text" | "image" | "text";
type Announcement = {
  id: string;
  title: string;
  layout: Layout;
  message: string;
  image: string;
  linkLabel: string;
  linkHref: string;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  updatedAt: string;
};
type List = { items: Announcement[]; total: number; page: number; perPage: number };
type FormValues = Omit<Announcement, "id" | "updatedAt" | "startsAt" | "endsAt"> & { startsAt?: Dayjs | null; endsAt?: Dayjs | null };

const FORM_ID = "announcement-form";
const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
/** Picker value ⇄ the ISO time the API stores; the picker shows the editor's own time zone. */
const toPicker = (iso: string | null) => (iso ? dayjs(iso) : null);
const toIso = (v?: Dayjs | null) => (v ? v.toISOString() : null);
const DATE_FORMAT = "DD MMM YYYY, hh:mm A";
const LAYOUTS: { value: Layout; label: string }[] = [
  { value: "image-text", label: "Image with text" },
  { value: "image", label: "Image only" },
  { value: "text", label: "Text only" },
];
const NEEDS_IMAGE = "Choose a picture for an image-only announcement.";

/** Whether the site shows it right now, will later, did before, or is switched off. */
function status(a: Announcement): { label: string; color: string } {
  const now = Date.now();
  if (!a.isActive) return { label: "Off", color: "default" };
  if (a.startsAt && new Date(a.startsAt).getTime() > now) return { label: "Scheduled", color: "blue" };
  if (a.endsAt && new Date(a.endsAt).getTime() <= now) return { label: "Ended", color: "orange" };
  return { label: "On", color: "green" };
}

/** The create / edit form. Mounted fresh for every opening; an edit starts from freshly loaded data. */
function AnnouncementForm({ initial, onSubmit }: { initial: Announcement | null; onSubmit: (v: FormValues) => void }) {
  const [form] = Form.useForm<FormValues>();
  // The picture is chosen with the media picker, not typed, so it lives here rather than as a form field (setting a
  // field from outside makes antd's form log a spurious "circular references" warning).
  const [image, setImage] = useState(initial?.image ?? "");
  const [imageError, setImageError] = useState("");
  const layout: Layout = Form.useWatch("layout", form) ?? initial?.layout ?? "image-text";
  const pickImage = (url: string) => { setImage(url); if (url) setImageError(""); };
  const finish = (v: FormValues) => {
    if (v.layout === "image" && !image) { setImageError(NEEDS_IMAGE); return; }
    onSubmit({ ...v, image });
  };
  return (
    <Form<FormValues>
      id={FORM_ID}
      name="announcement"
      form={form}
      layout="vertical"
      requiredMark="optional"
      initialValues={
        initial
          ? { ...initial, startsAt: toPicker(initial.startsAt), endsAt: toPicker(initial.endsAt) }
          : { title: "", layout: "image-text", message: "", linkLabel: "", linkHref: "", isActive: true, startsAt: null, endsAt: null }
      }
      onFinish={finish}
      onFinishFailed={({ values }) => { if (values.layout === "image" && !image) setImageError(NEEDS_IMAGE); }}
    >
      <Form.Item name="layout" label="The pop-up shows" rules={[{ required: true, message: "Choose what the pop-up shows." }]} extra={layout === "image" ? "Only the picture; it opens the link below when clicked." : layout === "text" ? "The title, message and button, without a picture." : "The picture on top, then the title, message and button."}>
        <Radio.Group optionType="button" buttonStyle="solid" options={LAYOUTS} />
      </Form.Item>
      <Form.Item name="title" label="Title" extra={layout === "image" ? "Not shown on the pop-up; screen readers read it, and it names the announcement here." : undefined} rules={[{ required: true, whitespace: true, message: "Give the announcement a title." }, { max: 120, message: "Keep the title under 120 characters." }]}>
        <Input placeholder="e.g. Thulir Talent Test 2026 registration is open" />
      </Form.Item>
      {layout !== "text" && (
        <Form.Item
          label="Picture"
          required={layout === "image"}
          validateStatus={imageError ? "error" : undefined}
          help={imageError || undefined}
          extra={layout === "image" ? "The whole pop-up. Pick from the media library or upload a new one." : "Shown at the top of the pop-up. Pick from the media library or upload a new one."}
        >
          <MediaField value={image} onChange={pickImage} />
        </Form.Item>
      )}
      {layout !== "image" && (
        <Form.Item name="message" label="Message" rules={[{ max: 1000, message: "Keep the message under 1,000 characters." }]}>
          <Input.TextArea rows={4} showCount maxLength={1000} />
        </Form.Item>
      )}
      <Flex gap={12} wrap>
        {layout !== "image" && (
          <Form.Item name="linkLabel" label="Button text" style={{ flex: "1 1 180px" }} rules={[{ max: 40, message: "Keep it under 40 characters." }]}>
            <Input placeholder="e.g. Register now" />
          </Form.Item>
        )}
        <Form.Item
          name="linkHref"
          label={layout === "image" ? "Picture opens" : "Button opens"}
          style={{ flex: "2 1 260px" }}
          rules={[{ pattern: /^(\/(?!\/)|https?:\/\/|mailto:|tel:)/i, message: "Start with /, https://, mailto: or tel:." }]}
        >
          <Input placeholder="/product/thulir-talent-test-2026/" />
        </Form.Item>
      </Flex>
      <Flex gap={12} wrap>
        <Form.Item name="startsAt" label="Show from" style={{ flex: "1 1 220px" }} extra="Empty: straight away.">
          <DatePicker showTime={{ use12Hours: true, format: "hh:mm A", minuteStep: 5 }} format={DATE_FORMAT} placeholder="Straight away" style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item
          name="endsAt"
          label="Show until"
          style={{ flex: "1 1 220px" }}
          extra="Empty: until you switch it off."
          dependencies={["startsAt"]}
          rules={[({ getFieldValue }) => ({ validator: (_, v: Dayjs | null) => (!v || !getFieldValue("startsAt") || v.isAfter(getFieldValue("startsAt")) ? Promise.resolve() : Promise.reject(new Error("Choose a time after “Show from”."))) })]}
        >
          <DatePicker showTime={{ use12Hours: true, format: "hh:mm A", minuteStep: 5 }} format={DATE_FORMAT} placeholder="Until switched off" style={{ width: "100%" }} />
        </Form.Item>
      </Flex>
      <Form.Item name="isActive" label="Show on the website" valuePropName="checked">
        <Switch checkedChildren="On" unCheckedChildren="Off" />
      </Form.Item>
    </Form>
  );
}

/** Loads the announcement being edited, then mounts the form with it. */
function EditBody({ id, onSubmit }: { id: string; onSubmit: (v: FormValues) => void }) {
  const one = useQuery({ queryKey: ["cms", "announcement", id], queryFn: () => api<Announcement>("GET", `/api/cms/announcements/${id}`), staleTime: 0, gcTime: 0 });
  if (one.isPending) return <Spin />;
  if (one.error) return <Alert type="error" showIcon message="Could not load the announcement." description={one.error.message} action={<Button size="small" onClick={() => one.refetch()}>Try again</Button>} />;
  return <AnnouncementForm initial={one.data} onSubmit={onSubmit} />;
}

/**
 * Pop-up announcements for the public site: a picture, a title, a message and an optional button. The site shows the one
 * that is on and inside its dates (the most recently started) on a visitor's first page and every time the home page loads.
 */
export default function AnnouncementsPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<"new" | string | null>(null);
  const list = useAdminList<List>("announcements", "/api/cms/announcements", { page });

  const save = useMutation({
    mutationFn: (v: FormValues) => {
      const body = { ...v, startsAt: toIso(v.startsAt), endsAt: toIso(v.endsAt) };
      return editing === "new" ? api<Announcement>("POST", "/api/cms/announcements", body) : api<Announcement>("PUT", `/api/cms/announcements/${editing}`, body);
    },
    onSuccess: () => {
      message.success(editing === "new" ? "Announcement created" : "Announcement saved");
      qc.invalidateQueries({ queryKey: ["admin", "announcements"] });
      setEditing(null);
    },
    onError: (e) => { message.error(e.message || "Could not save the announcement"); },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api("DELETE", `/api/cms/announcements/${id}`),
    onSuccess: () => {
      message.success("Announcement deleted");
      qc.invalidateQueries({ queryKey: ["admin", "announcements"] });
    },
    onError: (e) => { message.error(e.message || "Could not delete the announcement"); },
  });

  const items = list.data?.items ?? [];
  const showing = items.filter((a) => status(a).label === "On");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Announcements</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing("new")}>New announcement</Button>
      </div>
      <Alert
        style={{ marginBottom: 16 }}
        type="info"
        showIcon
        message="Shown as a pop-up on a visitor's first page and every time the home page loads."
        description={showing.length === 0 ? "Nothing is showing right now." : showing.length === 1 ? `Showing now: “${showing[0].title}”.` : `Showing now: ${showing.length} announcements, in one pop-up with Next (newest first): ${showing.map((a) => `“${a.title}”`).join(", ")}.`}
      />
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the announcements." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<Announcement>
          rowKey="id"
          loading={list.isFetching}
          dataSource={items}
          locale={{ emptyText: "No announcements yet. Use “New announcement” to add one." }}
          pagination={{ current: page, pageSize: list.data?.perPage ?? 20, total: list.data?.total ?? 0, showSizeChanger: false, onChange: setPage }}
          scroll={{ x: 760 }}
          columns={[
            { title: "Picture", dataIndex: "image", width: 90, render: (src: string) => (src ? <img src={src} alt="" style={{ width: 64, height: 40, objectFit: "cover", borderRadius: 4 }} /> : "—") },
            { title: "Title", dataIndex: "title", render: (t: string, r) => <Button type="link" style={{ padding: 0, fontWeight: 600 }} onClick={() => setEditing(r.id)}>{t}</Button> },
            { title: "Shows", dataIndex: "layout", width: 150, render: (l: Layout) => LAYOUTS.find((x) => x.value === l)?.label ?? "Image with text" },
            { title: "Status", key: "status", width: 110, render: (_, r) => { const s = status(r); return <Tag color={s.color}>{s.label}</Tag>; } },
            { title: "Dates", key: "dates", width: 260, render: (_, r) => (r.startsAt || r.endsAt ? `${r.startsAt ? fmt(r.startsAt) : "Now"} – ${r.endsAt ? fmt(r.endsAt) : "no end"}` : "Always") },
            {
              title: "Actions",
              key: "actions",
              width: 120,
              render: (_, r) => (
                <Space>
                  <Button icon={<EditOutlined />} aria-label={`Edit “${r.title}”`} onClick={() => setEditing(r.id)} />
                  <Popconfirm
                    title="Delete this announcement?"
                    description={`“${r.title}” will be removed from the website and cannot be restored.`}
                    okText="Delete"
                    okButtonProps={{ danger: true }}
                    cancelText="Keep it"
                    onConfirm={() => remove.mutate(r.id)}
                  >
                    <Button danger icon={<DeleteOutlined />} aria-label={`Delete “${r.title}”`} disabled={remove.isPending && remove.variables === r.id} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      )}
      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New announcement" : "Edit announcement"}
        width={560}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" form={FORM_ID} loading={save.isPending}>{editing === "new" ? "Create announcement" : "Save changes"}</Button>
          </Space>
        }
      >
        {editing === "new" && <AnnouncementForm initial={null} onSubmit={(v) => save.mutate(v)} />}
        {editing && editing !== "new" && <EditBody id={editing} onSubmit={(v) => save.mutate(v)} />}
      </Drawer>
    </div>
  );
}
