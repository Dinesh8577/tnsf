"use client";
import { CheckOutlined, DeleteOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { Alert, App, Button, Popconfirm, Rate, Segmented, Space, Table, Tag, Typography } from "antd";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { api } from "@/app/admin/_lib/apiClient";

type Review = { id: string; rating: number; text: string; authorName: string; authorEmail: string; date: string; status: "pending" | "approved"; productName: string; productSlug: string };
type List = { items: Review[]; total: number; pending: number; page: number; perPage: number };

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Product reviews sent from the product pages. New ones are hidden until approved here. */
export default function ReviewsPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [status, setStatus] = useState<"pending" | "approved" | "all">("pending");
  const [page, setPage] = useState(1);
  const list = useAdminList<List>("reviews", "/api/cms/reviews", { status: status === "all" ? undefined : status, page });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "reviews"] });
  const setReviewStatus = useMutation({
    mutationFn: (v: { id: string; status: Review["status"] }) => api("PATCH", `/api/cms/reviews/${v.id}`, { status: v.status }),
    onSuccess: (_, v) => {
      message.success(v.status === "approved" ? "Review approved: it now shows on the product page" : "Review hidden from the product page");
      refresh();
    },
    onError: (e) => { message.error(e.message || "Could not change the review"); },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api("DELETE", `/api/cms/reviews/${id}`),
    onSuccess: () => {
      message.success("Review deleted");
      refresh();
    },
    onError: (e) => { message.error(e.message || "Could not delete the review"); },
  });
  const busy = (id: string) => (setReviewStatus.isPending && setReviewStatus.variables?.id === id) || (remove.isPending && remove.variables === id);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Reviews</h1>
        <Segmented
          value={status}
          onChange={(v) => { setStatus(v as typeof status); setPage(1); }}
          options={[
            { value: "pending", label: `Waiting for approval${list.data ? ` (${list.data.pending})` : ""}` },
            { value: "approved", label: "Approved" },
            { value: "all", label: "All" },
          ]}
        />
      </div>
      <Alert style={{ marginBottom: 16 }} type="info" showIcon message="Reviews from the product pages appear here first. Only approved reviews are shown to visitors; the reviewer's email is never published." />
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the reviews." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<Review>
          rowKey="id"
          loading={list.isFetching}
          dataSource={list.data?.items ?? []}
          locale={{ emptyText: status === "pending" ? "No reviews are waiting for approval." : "No reviews yet." }}
          pagination={{ current: page, pageSize: list.data?.perPage ?? 30, total: list.data?.total ?? 0, showSizeChanger: false, onChange: setPage }}
          scroll={{ x: 900 }}
          columns={[
            {
              title: "Review",
              key: "review",
              render: (_, r) => (
                <div>
                  <Rate disabled value={r.rating} style={{ fontSize: 14 }} />
                  <Typography.Paragraph style={{ margin: "4px 0 0", whiteSpace: "pre-line" }} ellipsis={{ rows: 4, expandable: true, symbol: "Show all" }}>{r.text}</Typography.Paragraph>
                </div>
              ),
            },
            { title: "By", key: "by", width: 220, render: (_, r) => <div><strong>{r.authorName}</strong><div style={{ color: "#888", wordBreak: "break-all" }}>{r.authorEmail}</div></div> },
            { title: "Product", key: "product", width: 220, render: (_, r) => (r.productSlug ? <a href={`/product/${r.productSlug}/`} target="_blank" rel="noopener noreferrer">{r.productName}</a> : r.productName) },
            { title: "Sent", dataIndex: "date", width: 150, render: (d: string) => fmt(d) },
            { title: "Status", dataIndex: "status", width: 110, render: (s: Review["status"]) => <Tag color={s === "approved" ? "green" : "orange"}>{s === "approved" ? "Approved" : "Waiting"}</Tag> },
            {
              title: "Actions",
              key: "actions",
              width: 200,
              render: (_, r) => (
                <Space wrap>
                  {r.status === "pending" ? (
                    <Button type="primary" icon={<CheckOutlined />} loading={busy(r.id)} onClick={() => setReviewStatus.mutate({ id: r.id, status: "approved" })}>Approve</Button>
                  ) : (
                    <Button icon={<EyeInvisibleOutlined />} loading={busy(r.id)} onClick={() => setReviewStatus.mutate({ id: r.id, status: "pending" })}>Hide</Button>
                  )}
                  <Popconfirm
                    title="Delete this review?"
                    description={`The review by ${r.authorName} of “${r.productName}” will be removed for good.`}
                    okText="Delete"
                    okButtonProps={{ danger: true }}
                    cancelText="Keep it"
                    onConfirm={() => remove.mutate(r.id)}
                  >
                    <Button danger icon={<DeleteOutlined />} aria-label={`Delete the review by ${r.authorName}`} disabled={busy(r.id)} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
