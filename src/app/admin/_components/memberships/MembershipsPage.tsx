"use client";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Descriptions, Input, Select, Table, Tag, type TableColumnsType } from "antd";
import { useState } from "react";
import MemberStatus from "@/app/admin/_components/dashboard/MemberStatus";
import type { District, MembershipRow } from "@/app/admin/_components/dashboard/types";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { api } from "@/app/admin/_lib/apiClient";

/** A row of GET /api/dashboard/memberships. */
type Row = MembershipRow & { state: string; interestedArea: string; participation: string; accountEmail: string; source: "website" | "portal" };
type ListPage = { items: Row[]; total: number; page: number; pageSize: number };

const STYLES = `
.members-filters{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:12px;margin-bottom:16px}
.members-filters label{display:block;font-size:13px;color:#444;margin-bottom:4px}
@media (max-width:900px){.members-filters{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.members-filters{grid-template-columns:minmax(0,1fr)}}
`;

const date = (v: string | null) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—");

const COLUMNS: TableColumnsType<Row> = [
  { title: "Membership No", dataIndex: "uniqueId", key: "uniqueId", render: (v: string) => v || "—" },
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Mobile", dataIndex: "mobileNumber", key: "mobileNumber" },
  { title: "District", dataIndex: "district", key: "district" },
  { title: "City", dataIndex: "city", key: "city" },
  { title: "Source", key: "source", render: (_, r) => (r.source === "website" ? <><Tag color="blue">Website</Tag>{r.accountEmail && <div style={{ fontSize: 12, color: "#666" }}>{r.accountEmail}</div>}</> : <Tag>Old portal</Tag>) },
  { title: "Payment", dataIndex: "paymentStatus", key: "paymentStatus", render: (v: string) => <Tag color={v === "Completed" ? "green" : "orange"}>{v}</Tag> },
  { title: "Status", key: "isActive", render: (_, r) => <Tag color={r.isActive ? "green" : "default"}>{r.isActive ? "Active" : "Inactive"}</Tag> },
  { title: "Joined", dataIndex: "createdAt", key: "createdAt", render: date },
];

/** Everything the member filled in, and the status control (activate / deactivate). */
function Details({ row }: { row: Row }) {
  return (
    <>
      <Descriptions size="small" column={{ xs: 1, sm: 2, lg: 3 }} items={[
        { key: "age", label: "Age", children: row.age ?? "—" },
        { key: "guardian", label: "Guardian", children: row.guardianName || "—" },
        { key: "occupation", label: "Occupation", children: row.occupation || "—" },
        { key: "work", label: "Work location", children: row.workLocation || "—" },
        { key: "address", label: "Address", children: row.residentialAddress || "—" },
        { key: "state", label: "State", children: row.state || "—" },
        { key: "pin", label: "PIN code", children: row.pinCode || "—" },
        { key: "interest", label: "Area of interest", children: row.interestedArea || "—" },
        { key: "events", label: "TNSF events", children: row.participation || "—" },
        { key: "ref", label: "Payment reference", children: row.paymentReferenceId || row.razorpayPaymentId || "—" },
      ]} />
      <div style={{ marginTop: 8 }}><MemberStatus kind="membership" row={row} /></div>
    </>
  );
}

/** Membership List: every TNSF membership (old portal and website), searchable, with each member's details and status. */
export default function MembershipsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [source, setSource] = useState<string>();
  const search = useDebouncedValue(q);
  const list = useAdminList<ListPage>("memberships", "/api/dashboard/memberships", { q: search, district, status, source, page, pageSize });
  const districts = useQuery({ queryKey: ["admin", "dashboard", "districts"], queryFn: ({ signal }) => api<District[]>("GET", "/api/dashboard/districts", undefined, signal), staleTime: 5 * 60_000 });
  const filtered = Boolean(search || district || status || source);
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };

  return (
    <div>
      <style>{STYLES}</style>
      <h2 style={{ margin: "0 0 16px", fontSize: 20 }}>{list.data?.total ?? 0} Members</h2>
      <div className="members-filters">
        <div>
          <label htmlFor="members-q">Search</label>
          <Input id="members-q" allowClear maxLength={100} placeholder="Name, mobile or membership number" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <div>
          <label htmlFor="members-district">District</label>
          <Select id="members-district" allowClear showSearch optionFilterProp="label" placeholder="All districts" style={{ width: "100%" }} value={district} onChange={reset(setDistrict)}
            loading={districts.isPending} options={districts.data?.map((d) => ({ value: d.id, label: d.name }))} />
        </div>
        <div>
          <label htmlFor="members-status">Status</label>
          <Select id="members-status" allowClear placeholder="Active and inactive" style={{ width: "100%" }} value={status} onChange={reset(setStatus)}
            options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        </div>
        <div>
          <label htmlFor="members-source">Source</label>
          <Select id="members-source" allowClear placeholder="Website and old portal" style={{ width: "100%" }} value={source} onChange={reset(setSource)}
            options={[{ value: "website", label: "Website" }, { value: "portal", label: "Old portal" }]} />
        </div>
      </div>
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the members." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<Row>
          rowKey="id" columns={COLUMNS} dataSource={list.data?.items ?? []} loading={list.isFetching} scroll={{ x: "max-content" }}
          expandable={{ expandedRowRender: (r) => <Details row={r} /> }}
          locale={{ emptyText: filtered ? "No members match these filters. Clear a filter to see more." : "No members yet." }}
          pagination={{ current: page, pageSize, total: list.data?.total ?? 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50], onChange: (p, s) => { setPage(s !== pageSize ? 1 : p); setPageSize(s); } }}
        />
      )}
    </div>
  );
}
