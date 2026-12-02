"use client";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Drawer, Flex, Form, Input, InputNumber, Popconfirm, Select, Space, Spin, Switch, Table, Tag } from "antd";
import { useState } from "react";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { api } from "@/app/admin/_lib/apiClient";
import { CATEGORIES_KEY, useCategories } from "./CategoriesPage";
import { MediaField } from "./MediaPicker";
import { RichTextEditor } from "./RichTextEditor";

type PlanPrices = { oneYearPrice: number | null; oneYearRegularPrice: number | null; tenYearPrice: number | null; tenYearRegularPrice: number | null };
type Row = PlanPrices & { id: string; slug: string; name: string; type: "simple" | "variable"; sku: string; price: number; regularPrice: number; inStock: boolean; isActive: boolean; image: string; categories: string[]; options: number; isSubscription: boolean; updatedAt: string };
type Product = Row & { images: string[]; shortDescriptionHtml: string; descriptionHtml: string };
type List = { items: Row[]; total: number; page: number; perPage: number };
type FormValues = PlanPrices & { name: string; slug: string; sku: string; price: number | null; regularPrice: number | null; categories: string[]; inStock: boolean; isActive: boolean; shortDescriptionHtml: string; descriptionHtml: string };

const FORM_ID = "product-form";
const MAX_IMAGES = 12;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const PLAN_FIELDS = [
  { key: "oneYear", label: "1 year" },
  { key: "tenYear", label: "10 years" },
] as const;

/** Selling price and regular price for one period. The regular price may be left empty (same as the price) but never be lower. */
function PlanPriceFields({ plan }: { plan: (typeof PLAN_FIELDS)[number] }) {
  const priceName = `${plan.key}Price` as const;
  return (
    <Flex gap={12} wrap>
      <Form.Item name={priceName} label={`${plan.label}: price (₹)`} style={{ flex: "1 1 160px" }} rules={[{ required: true, message: `Enter the ${plan.label} price in rupees.` }]}>
        <InputNumber min={0} max={10_000_000} step={1} precision={2} style={{ width: "100%" }} placeholder="150" />
      </Form.Item>
      <Form.Item
        name={`${plan.key}RegularPrice`}
        label={`${plan.label}: regular price (₹)`}
        style={{ flex: "1 1 160px" }}
        extra="Higher than the price to show it as on sale. Empty: same as the price."
        dependencies={[priceName]}
        rules={[({ getFieldValue }) => ({ validator: (_, v: number | null) => (v === null || v === undefined || v >= (getFieldValue(priceName) ?? 0) ? Promise.resolve() : Promise.reject(new Error("Make it the same as or higher than the price."))) })]}
      >
        <InputNumber min={0} max={10_000_000} step={1} precision={2} style={{ width: "100%" }} />
      </Form.Item>
    </Flex>
  );
}

function ProductForm({ initial, onSubmit }: { initial: Product | null; onSubmit: (v: FormValues & { images: string[] }) => void }) {
  const [form] = Form.useForm<FormValues>();
  const cats = useCategories();
  // Pictures are chosen with the media picker, so they live outside the form (see AnnouncementsPage).
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const chosen = Form.useWatch("categories", form) ?? initial?.categories ?? [];
  // Subscriptions are priced per period (1 year, 10 years) instead of at one price.
  const isSubscription = chosen.some((slug) => cats.data?.find((c) => c.slug === slug)?.isSubscription);
  const hasOptions = initial?.type === "variable" && initial.options > 0 && !initial.isSubscription;
  const setImage = (i: number, url: string) => setImages((all) => (url ? all.map((s, j) => (j === i ? url : s)) : all.filter((_, j) => j !== i)));
  return (
    <Form<FormValues>
      id={FORM_ID}
      name="product"
      form={form}
      layout="vertical"
      requiredMark="optional"
      initialValues={
        initial
          ? { ...initial }
          : { name: "", slug: "", sku: "", price: null, regularPrice: null, oneYearPrice: null, oneYearRegularPrice: null, tenYearPrice: null, tenYearRegularPrice: null, categories: [], inStock: true, isActive: true, shortDescriptionHtml: "", descriptionHtml: "" }
      }
      onFinish={(v) => onSubmit({ ...v, images })}
    >
      <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true, message: "Give the product a name." }, { max: 200, message: "Keep it under 200 characters." }]}>
        <Input placeholder="e.g. Wonders of the Night Sky" />
      </Form.Item>
      <Form.Item name="categories" label="Categories" rules={[{ required: true, type: "array", min: 1, message: "Choose at least one category." }]} extra={cats.error ? "Could not load the categories; close and open this form again." : undefined}>
        <Select mode="multiple" loading={cats.isPending} showSearch optionFilterProp="label" placeholder="Choose categories" options={(cats.data ?? []).map((c) => ({ value: c.slug, label: c.name }))} />
      </Form.Item>
      {isSubscription ? (
        PLAN_FIELDS.map((plan) => <PlanPriceFields key={plan.key} plan={plan} />)
      ) : hasOptions ? (
        <Alert style={{ marginBottom: 16 }} type="info" showIcon message={`This product has ${initial.options} options, each with its own price. Their prices are not changed here.`} />
      ) : (
        <Flex gap={12} wrap>
          <Form.Item name="price" label="Price (₹)" style={{ flex: "1 1 160px" }} rules={[{ required: true, message: "Enter the price in rupees." }]}>
            <InputNumber min={0} max={10_000_000} step={1} precision={2} style={{ width: "100%" }} placeholder="150" />
          </Form.Item>
          <Form.Item
            name="regularPrice"
            label="Regular price (₹)"
            style={{ flex: "1 1 160px" }}
            extra="Higher than the price to show it as on sale. Empty: same as the price."
            dependencies={["price"]}
            rules={[({ getFieldValue }) => ({ validator: (_, v: number | null) => (v === null || v === undefined || v >= (getFieldValue("price") ?? 0) ? Promise.resolve() : Promise.reject(new Error("Make it the same as or higher than the price."))) })]}
          >
            <InputNumber min={0} max={10_000_000} step={1} precision={2} style={{ width: "100%" }} />
          </Form.Item>
        </Flex>
      )}
      <Flex gap={12} wrap>
        <Form.Item name="slug" label="Address" style={{ flex: "2 1 220px" }} extra="Shown as /product/<address>/. Empty: made from the name." rules={[{ pattern: /^[\p{L}\p{N}\p{M}-]*$/u, message: "Use letters, numbers and dashes only." }]}>
          <Input placeholder="wonders-of-the-night-sky" />
        </Form.Item>
        <Form.Item name="sku" label="SKU" style={{ flex: "1 1 140px" }} rules={[{ max: 60, message: "Keep it under 60 characters." }]}>
          <Input />
        </Form.Item>
      </Flex>
      <Form.Item label="Pictures" extra="The first picture is the main one in lists.">
        <Flex vertical gap={8}>
          {images.map((src, i) => <MediaField key={`${i}-${src}`} value={src} onChange={(url) => setImage(i, url)} />)}
          {images.length < MAX_IMAGES && <MediaField key={`new-${images.length}`} value="" onChange={(url) => url && setImages((all) => [...all, url])} />}
        </Flex>
      </Form.Item>
      <Form.Item name="shortDescriptionHtml" label="Short description" extra="Shown next to the price.">
        <RichTextEditor minHeight={100} />
      </Form.Item>
      <Form.Item name="descriptionHtml" label="Description" extra="Shown in the Description tab.">
        <RichTextEditor />
      </Form.Item>
      <Flex gap={24} wrap>
        <Form.Item name="inStock" label="In stock" valuePropName="checked">
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
        <Form.Item name="isActive" label="Show on the website" valuePropName="checked">
          <Switch checkedChildren="On" unCheckedChildren="Off" />
        </Form.Item>
      </Flex>
    </Form>
  );
}

function EditBody({ id, onSubmit }: { id: string; onSubmit: (v: FormValues & { images: string[] }) => void }) {
  const one = useQuery({ queryKey: ["cms", "product", id], queryFn: () => api<Product>("GET", `/api/cms/products/${id}`), staleTime: 0, gcTime: 0 });
  if (one.isPending) return <Spin />;
  if (one.error) return <Alert type="error" showIcon message="Could not load the product." description={one.error.message} action={<Button size="small" onClick={() => one.refetch()}>Try again</Button>} />;
  return <ProductForm initial={one.data} onSubmit={onSubmit} />;
}

/** The shop's products: create, edit, hide and delete them, and place them in categories. */
export default function ProductsPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [editing, setEditing] = useState<"new" | string | null>(null);
  const search = useDebouncedValue(q, 300);
  const cats = useCategories();
  const list = useAdminList<List>("products", "/api/cms/products", { q: search, category, status, page });
  const nameOf = (slug: string) => cats.data?.find((c) => c.slug === slug)?.name ?? slug;

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "products"] });
    qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
  };
  const save = useMutation({
    mutationFn: (v: FormValues & { images: string[] }) => (editing === "new" ? api("POST", "/api/cms/products", v) : api("PUT", `/api/cms/products/${editing}`, v)),
    onSuccess: () => { message.success(editing === "new" ? "Product created" : "Product saved"); refresh(); setEditing(null); },
    onError: (e) => { message.error(e.message || "Could not save the product"); },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api("DELETE", `/api/cms/products/${id}`),
    onSuccess: () => { message.success("Product deleted"); refresh(); },
    onError: (e) => { message.error(e.message || "Could not delete the product"); },
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Products</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing("new")}>New product</Button>
      </div>
      <Flex gap={8} wrap style={{ marginBottom: 16 }}>
        <Input.Search aria-label="Search products" placeholder="Search by name or SKU" allowClear value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} style={{ flex: "2 1 220px" }} />
        <Select aria-label="Category" allowClear showSearch optionFilterProp="label" placeholder="All categories" value={category} onChange={(v) => { setCategory(v); setPage(1); }} style={{ flex: "1 1 180px" }}
          options={[{ value: "__none", label: "No category" }, ...(cats.data ?? []).map((c) => ({ value: c.slug, label: c.name }))]} />
        <Select aria-label="Status" allowClear placeholder="Shown and hidden" value={status} onChange={(v) => { setStatus(v); setPage(1); }} style={{ flex: "1 1 160px" }}
          options={[{ value: "active", label: "Shown" }, { value: "hidden", label: "Hidden" }]} />
      </Flex>
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the products." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<Row>
          rowKey="id"
          loading={list.isFetching}
          dataSource={list.data?.items ?? []}
          locale={{ emptyText: search || category || status ? "No products match. Clear the search or filters." : "No products yet. Use “New product” to add one." }}
          pagination={{ current: page, pageSize: list.data?.perPage ?? 20, total: list.data?.total ?? 0, showSizeChanger: false, onChange: setPage }}
          scroll={{ x: 820 }}
          columns={[
            { title: "Picture", dataIndex: "image", width: 80, render: (src: string) => (src ? <img src={src} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 4 }} /> : "—") },
            { title: "Name", dataIndex: "name", render: (t: string, r) => <Button type="link" style={{ padding: 0, fontWeight: 600, whiteSpace: "normal", textAlign: "left", height: "auto" }} onClick={() => setEditing(r.id)}>{t}</Button> },
            { title: "Categories", dataIndex: "categories", render: (cs: string[]) => (cs.length ? cs.map((c) => <Tag key={c}>{nameOf(c)}</Tag>) : <Tag color="orange">None</Tag>) },
            { title: "Price", key: "price", width: 130, render: (_, r) => (r.isSubscription ? <span>1 yr {rupees(r.oneYearPrice ?? 0)}<br />10 yrs {rupees(r.tenYearPrice ?? 0)}</span> : r.options ? `${r.options} options` : r.regularPrice > r.price ? <span><s style={{ color: "#999" }}>{rupees(r.regularPrice)}</s> {rupees(r.price)}</span> : rupees(r.price)) },
            { title: "Status", key: "status", width: 130, render: (_, r) => <Space size={4} wrap>{r.isActive ? <Tag color="green">Shown</Tag> : <Tag>Hidden</Tag>}{!r.inStock && <Tag color="red">Out of stock</Tag>}</Space> },
            {
              title: "Actions",
              key: "actions",
              width: 120,
              render: (_, r) => (
                <Space>
                  <Button icon={<EditOutlined />} aria-label={`Edit “${r.name}”`} onClick={() => setEditing(r.id)} />
                  <Popconfirm
                    title="Delete this product?"
                    description={`“${r.name}” will be removed from the shop and cannot be restored. To take it off sale for now, switch off “Show on the website” instead.`}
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
        title={editing === "new" ? "New product" : "Edit product"}
        width={640}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" form={FORM_ID} loading={save.isPending}>{editing === "new" ? "Create product" : "Save changes"}</Button>
          </Space>
        }
      >
        {editing === "new" && <ProductForm initial={null} onSubmit={(v) => save.mutate(v)} />}
        {editing && editing !== "new" && <EditBody id={editing} onSubmit={(v) => save.mutate(v)} />}
      </Drawer>
    </div>
  );
}
