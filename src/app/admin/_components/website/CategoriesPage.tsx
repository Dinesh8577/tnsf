"use client";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Drawer, Form, Input, Popconfirm, Select, Space, Table, Tooltip } from "antd";
import { useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import { MediaField } from "./MediaPicker";

export type Category = { id: string; slug: string; name: string; parentSlug: string | null; image: string; count: number; isSubscription: boolean };
type FormValues = { name: string; slug: string; parentSlug?: string };

const FORM_ID = "category-form";
export const CATEGORIES_KEY = ["cms", "categories"];
export const useCategories = () => useQuery({ queryKey: CATEGORIES_KEY, queryFn: () => api<Category[]>("GET", "/api/cms/categories") });

function CategoryForm({ initial, all, onSubmit }: { initial: Category | null; all: Category[]; onSubmit: (v: FormValues & { image: string }) => void }) {
  const [form] = Form.useForm<FormValues>();
  const [image, setImage] = useState(initial?.image ?? "");
  const parents = all.filter((c) => c.slug !== initial?.slug).map((c) => ({ value: c.slug, label: c.name }));
  return (
    <Form<FormValues>
      id={FORM_ID}
      name="category"
      form={form}
      layout="vertical"
      requiredMark="optional"
      initialValues={{ name: initial?.name ?? "", slug: initial?.slug ?? "", parentSlug: initial?.parentSlug ?? undefined }}
      onFinish={(v) => onSubmit({ ...v, image })}
    >
      <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true, message: "Give the category a name." }, { max: 120, message: "Keep it under 120 characters." }]}>
        <Input placeholder="e.g. Astronomy" />
      </Form.Item>
      <Form.Item name="slug" label="Address" extra={`Shown as /product-category/<address>/. Empty: made from the name.${initial ? " Changing it moves its products along." : ""}`} rules={[{ pattern: /^[\p{L}\p{N}\p{M}-]*$/u, message: "Use letters, numbers and dashes only." }]}>
        <Input placeholder="astronomy" />
      </Form.Item>
      <Form.Item name="parentSlug" label="Parent category" extra="Empty: a top-level category.">
        <Select allowClear showSearch optionFilterProp="label" options={parents} placeholder="None (top level)" />
      </Form.Item>
      <Form.Item label="Picture">
        <MediaField value={image} onChange={setImage} />
      </Form.Item>
    </Form>
  );
}

/** Product categories: the shop's category list and the categories a product can be placed in. */
export default function CategoriesPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<"new" | Category | null>(null);
  const list = useCategories();
  const all = list.data ?? [];
  const nameOf = (slug: string | null) => (slug ? all.find((c) => c.slug === slug)?.name ?? slug : "—");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
    qc.invalidateQueries({ queryKey: ["cms", "lookups"] });
    qc.invalidateQueries({ queryKey: ["admin", "products"] });
  };
  const save = useMutation({
    mutationFn: (v: FormValues & { image: string }) => (editing === "new" ? api("POST", "/api/cms/categories", v) : api("PUT", `/api/cms/categories/${(editing as Category).id}`, v)),
    onSuccess: () => { message.success(editing === "new" ? "Category created" : "Category saved"); refresh(); setEditing(null); },
    onError: (e) => { message.error(e.message || "Could not save the category"); },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api("DELETE", `/api/cms/categories/${id}`),
    onSuccess: () => { message.success("Category deleted"); refresh(); },
    onError: (e) => { message.error(e.message || "Could not delete the category"); },
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Product categories</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing("new")}>New category</Button>
      </div>
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the categories." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<Category>
          rowKey="id"
          loading={list.isFetching}
          dataSource={all}
          locale={{ emptyText: "No categories yet. Use “New category” to add one." }}
          pagination={{ pageSize: 50, showSizeChanger: false, hideOnSinglePage: true }}
          scroll={{ x: 640 }}
          columns={[
            { title: "Name", dataIndex: "name", render: (t: string, r) => (r.isSubscription ? <span style={{ fontWeight: 600 }}>{t}</span> : <Button type="link" style={{ padding: 0, fontWeight: 600 }} onClick={() => setEditing(r)}>{t}</Button>) },
            { title: "Address", dataIndex: "slug" },
            { title: "Parent", dataIndex: "parentSlug", render: nameOf },
            { title: "Products", dataIndex: "count", width: 100 },
            {
              title: "Actions",
              key: "actions",
              width: 120,
              render: (_, r) =>
                // Subscription pricing depends on this category, so it stays as it is (the server refuses changes too).
                r.isSubscription ? (
                  <Tooltip title="This category sets subscription pricing and cannot be edited or deleted.">
                    <Space>
                      <Button icon={<EditOutlined />} aria-label={`Edit “${r.name}” (not allowed)`} disabled />
                      <Button danger icon={<DeleteOutlined />} aria-label={`Delete “${r.name}” (not allowed)`} disabled />
                    </Space>
                  </Tooltip>
                ) : (
                  <Space>
                    <Button icon={<EditOutlined />} aria-label={`Edit “${r.name}”`} onClick={() => setEditing(r)} />
                    <Popconfirm
                      title="Delete this category?"
                      description={`“${r.name}” will be removed from the shop. Only empty categories can be deleted.`}
                      okText="Delete"
                      okButtonProps={{ danger: true }}
                      cancelText="Keep it"
                      onConfirm={() => remove.mutate(r.id)}
                    >
                      <Button danger icon={<DeleteOutlined />} aria-label={`Delete “${r.name}”`} disabled={remove.isPending && remove.variables === r.id} />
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
        title={editing === "new" ? "New category" : "Edit category"}
        width={480}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" form={FORM_ID} loading={save.isPending}>{editing === "new" ? "Create category" : "Save changes"}</Button>
          </Space>
        }
      >
        {editing !== null && <CategoryForm initial={editing === "new" ? null : editing} all={all} onSubmit={(v) => save.mutate(v)} />}
      </Drawer>
    </div>
  );
}
