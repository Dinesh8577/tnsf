"use client";
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { App, Button, Form, Input, Modal, Select, Space, Table, Tag } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { api } from "@/app/admin/_lib/apiClient";
import { type PageFull, type PageSummary } from "@/app/admin/_components/website/types";

type List = { items: PageSummary[]; total: number; page: number; perPage: number };

const slugify = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}\p{M}-]/gu, "").replace(/-+/g, "-").replace(/^-|-$/g, "");

const NEW_PAGE_FORM = "new-page-form";
/** The home page has its own screen (titles and carousel card counts only); other pages open in the page editor. */
const editHref = (p: PageSummary) => (p.isHome ? "/admin/website/home" : `/admin/website/pages/${p.id}`);
type NewPageValues = { title: string; slug?: string; from?: string };

/** The "New page" form. Its own component with its own form, mounted fresh every time the dialog opens. */
function NewPageForm({ pages, onSubmit }: { pages: PageSummary[]; onSubmit: (v: NewPageValues) => void }) {
  const [form] = Form.useForm<NewPageValues>();
  // The address lives outside the form: setting a field from onValuesChange makes antd warn about circular references.
  const [slug, setSlug] = useState("");
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  return (
    <Form<NewPageValues>
      id={NEW_PAGE_FORM}
      name="new-page"
      form={form}
      layout="vertical"
      onFinish={(v) => onSubmit({ ...v, slug })}
      initialValues={{ from: "blank" }}
      // Suggest the address from the title until the editor types an address of their own.
      onValuesChange={(changed: Partial<NewPageValues>) => { if (changed.title !== undefined && !isSlugEdited) setSlug(slugify(changed.title)); }}
    >
      <Form.Item name="title" label="Page title" rules={[{ required: true, message: "Enter a title" }]}>
        <Input autoFocus />
      </Form.Item>
      <Form.Item label="Page address" htmlFor="new-page-slug" extra="Letters, numbers and dashes. The page will open at /address/">
        <Input id="new-page-slug" aria-label="Page address" prefix="/" value={slug} onChange={(e) => { setSlug(e.target.value); setIsSlugEdited(true); }} />
      </Form.Item>
      <Form.Item name="from" label="Start from">
        <Select showSearch optionFilterProp="label" options={[{ value: "blank", label: "An empty page" }, ...pages.filter((p) => p.hasLayout).map((p) => ({ value: p.id, label: `A copy of “${p.title}”` }))]} />
      </Form.Item>
    </Form>
  );
}

export default function PagesList() {
  const { message, modal } = App.useApp();
  const router = useRouter();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  const list = useAdminList<List>("pages", "/api/cms/pages", { q: useDebouncedValue(q.trim(), 200), status, page });
  const data = list.data ?? null;
  const copyable = useQuery({ queryKey: ["cms", "pages-for-copy"], queryFn: () => api<List>("GET", "/api/cms/pages?type=page"), enabled: creating, staleTime: 60_000 });
  const all = copyable.data?.items ?? [];

  const createPage = useMutation({
    mutationFn: (values: NewPageValues) => api<PageFull>("POST", "/api/cms/pages", { title: values.title, slug: values.slug || slugify(values.title), from: values.from || "blank" }),
    onSuccess: (p) => {
      message.success("Page created");
      qc.invalidateQueries({ queryKey: ["admin", "pages"] });
      router.push(`/admin/website/pages/${p.id}`);
    },
    onError: (e) => { message.error(e.message || "Could not create the page"); },
  });
  const deletePage = useMutation({
    mutationFn: (id: string) => api("DELETE", `/api/cms/pages/${id}`),
    onSuccess: () => {
      message.success("Page deleted");
      qc.invalidateQueries({ queryKey: ["admin", "pages"] });
    },
    onError: (e) => { message.error(e.message || "Could not delete the page"); },
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Pages</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>New page</Button>
      </div>
      <Space wrap style={{ marginBottom: 12 }}>
        <Input.Search allowClear placeholder="Search by title or address" style={{ width: 300 }} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <Select allowClear placeholder="Any status" style={{ width: 150 }} value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />
      </Space>
      <Table<PageSummary>
        rowKey="id"
        loading={list.isFetching}
        dataSource={data?.items ?? []}
        pagination={{ current: page, pageSize: data?.perPage ?? 30, total: data?.total ?? 0, showSizeChanger: false, onChange: setPage }}
        scroll={{ x: 760 }}
        columns={[
          {
            title: "Title",
            dataIndex: "title",
            render: (t: string, r) => (
              <Space>
                <Link href={editHref(r)} style={{ fontWeight: 600 }}>{t}</Link>
                {r.isHome && <Tag color="blue">Home page</Tag>}
                {r.type === "post" && <Tag>Post</Tag>}
              </Space>
            ),
          },
          { title: "Address", dataIndex: "slug", render: (s: string, r) => (r.isHome ? "/" : `/${s}/`) },
          { title: "Status", dataIndex: "status", width: 110, render: (s: string) => <Tag color={s === "published" ? "green" : "orange"}>{s === "published" ? "Published" : "Draft"}</Tag> },
          { title: "Layout", dataIndex: "template", width: 130, render: (t: string) => (t.includes("groser") ? "Full width" : "Standard") },
          { title: "Changed", dataIndex: "updatedAt", width: 150, render: (d: string) => (d ? new Date(d).toLocaleDateString("en-IN") : "") },
          {
            title: "",
            width: 150,
            render: (_: unknown, r) => (
              <Space size={0}>
                <Link href={editHref(r)}><Button type="text" icon={<EditOutlined />} aria-label={`Edit ${r.title}`} /></Link>
                <Button type="text" icon={<EyeOutlined />} aria-label={`View ${r.title}`} href={r.isHome ? "/" : `/${encodeURIComponent(r.slug)}/${r.status === "draft" ? "?preview=1" : ""}`} target="_blank" />
                {!r.isHome && (
                  <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Delete ${r.title}`} onClick={() => modal.confirm({
                    title: `Delete “${r.title}”?`,
                    content: "The page is removed from the website. This cannot be undone.",
                    okText: "Delete page",
                    okButtonProps: { danger: true },
                    onOk: () => deletePage.mutateAsync(r.id).catch(() => undefined),
                  })} />
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        open={creating}
        title="New page"
        onCancel={() => setCreating(false)}
        okText="Create page"
        okButtonProps={{ htmlType: "submit", form: NEW_PAGE_FORM }}
        confirmLoading={createPage.isPending}
        destroyOnHidden
      >
        <NewPageForm pages={all} onSubmit={(v) => createPage.mutate(v)} />
      </Modal>
    </div>
  );
}
