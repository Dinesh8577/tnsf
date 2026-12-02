"use client";
import { ArrowLeftOutlined, DownloadOutlined } from "@ant-design/icons";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Alert, Button, Table, type TableColumnsType } from "antd";
import { useState, type ReactNode } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import MemberStatus from "./MemberStatus";
import type { Drilldown, MembershipRow, RecordsPage, SubscriptionRow, ThulirRow } from "./types";

const date = (v: string | null) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");
const dateTime = (v: string | null) => (v ? new Date(v).toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const rupees = (v: number | null) => (v == null ? "" : `₹${v.toLocaleString("en-IN")}`);

function Detail({ label, children, tone }: { label: string; children: ReactNode; tone?: "pending" | "done" }) {
  return <div className={`dash-detail${tone ? ` dash-detail--${tone}` : ""}`}><b>{label}:</b> {children || "—"}</div>;
}

const SUBSCRIPTION_COLUMNS: TableColumnsType<SubscriptionRow> = [
  { title: "Subscription UniqueId", dataIndex: "subUniqueId" },
  { title: "Subscriber Name", dataIndex: "subscriberName" },
  { title: "Email", dataIndex: "email" },
  { title: "Subscription", dataIndex: "product" },
  { title: "Subscription Type", dataIndex: "category" },
  { title: "Status", dataIndex: "status" },
  { title: "Subscription Status", dataIndex: "subscriptionStatus" },
];
const subscriptionDetails = (r: SubscriptionRow) => (
  <div className="dash-details">
    <Detail label="Test Type">{r.testType}</Detail>
    <Detail label="Subscription Status">{r.subscriptionStatus}</Detail>
    <Detail label="Number of Subscription">{r.numberOfSubscription}</Detail>
    <Detail label="Type">{r.numberOfSubscription > 1 ? "Bulk" : "Single"}</Detail>
    <Detail label="Price">{rupees(r.price)}</Detail>
    <Detail label="Discount Percentage">{r.discountPercentage ? `${r.discountPercentage}%` : "0"}</Detail>
    <Detail label="Total Price">{rupees(r.totalPrice)}</Detail>
    <Detail label="Auto Renewal">{r.autoRenewal ? "Yes" : "No"}</Detail>
    <Detail label="District">{r.district}</Detail>
    <Detail label="State">{r.state}</Detail>
    <Detail label="Start Date">{date(r.startDate)}</Detail>
    <Detail label="Expire Date">{date(r.endDate)}</Detail>
    {r.extendedDate && <Detail label="Extended Date">{date(r.extendedDate)}</Detail>}
  </div>
);

const statusText = (isActive: boolean) => (isActive ? "Active" : "Inactive");
const THULIR_COLUMNS: TableColumnsType<ThulirRow> = [
  { title: "Id", dataIndex: "uniqueId" },
  { title: "Email", dataIndex: "email" },
  { title: "Registration Number", dataIndex: "registrationNumber" },
  { title: "District", dataIndex: "district" },
  { title: "City", dataIndex: "city" },
  { title: "School Name", dataIndex: "schoolName" },
  { title: "Status", dataIndex: "isActive", render: statusText },
];
const MEMBERSHIP_COLUMNS: TableColumnsType<MembershipRow> = [
  { title: "Id", dataIndex: "uniqueId" },
  { title: "Name", dataIndex: "name" },
  { title: "Mobile Number", dataIndex: "mobileNumber" },
  { title: "District", dataIndex: "district" },
  { title: "City", dataIndex: "city" },
  { title: "Status", dataIndex: "isActive", render: statusText },
];

/** Payment and status details every Thulir and TNSF member shares, ending with the status editor. */
function paymentDetails(kind: "thulir" | "membership", r: ThulirRow | MembershipRow) {
  return (
    <>
      <Detail label="Payment Status" tone={r.paymentStatus === "Pending" ? "pending" : "done"}>{r.paymentStatus}</Detail>
      <Detail label="Razorpay Payment ID">{r.razorpayPaymentId}</Detail>
      <Detail label="Razorpay Order ID">{r.razorpayOrderId}</Detail>
      {r.paymentReferenceId && <Detail label="Reference Payment ID">{r.paymentReferenceId}</Detail>}
      <Detail label="Updated At">{dateTime(r.updatedAt)}</Detail>
      <MemberStatus kind={kind} row={r} />
    </>
  );
}
const thulirDetails = (r: ThulirRow) => (
  <div className="dash-details">
    <Detail label="School Type">{r.schoolType}</Detail>
    <Detail label="Home Location">{r.homeLocation}</Detail>
    <Detail label="Home Name">{r.homeName}</Detail>
    <Detail label="Address">{r.address}</Detail>
    <Detail label="Guide Teacher">{r.guideTeacher}</Detail>
    <Detail label="Child Coordinator">{r.childCoordinatorName}</Detail>
    <Detail label="District Coordinator">{r.districtCoordinatorName}</Detail>
    <Detail label="Registration Date">{dateTime(r.registrationDate)}</Detail>
    {paymentDetails("thulir", r)}
  </div>
);
const membershipDetails = (r: MembershipRow) => (
  <div className="dash-details">
    <Detail label="Age">{r.age}</Detail>
    <Detail label="Occupation">{r.occupation}</Detail>
    <Detail label="Work Location">{r.workLocation}</Detail>
    <Detail label="Residential Address">{r.residentialAddress}</Detail>
    <Detail label="Guardian Name">{r.guardianName}</Detail>
    <Detail label="Pin Code">{r.pinCode}</Detail>
    <Detail label="Joined">{dateTime(r.createdAt)}</Detail>
    {paymentDetails("membership", r)}
  </div>
);

/** The records behind the chosen bar: a server-paged table with expandable details and a spreadsheet download. */
export default function RecordsView({ drilldown, onBack }: { drilldown: Drilldown; onBack: () => void }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const params = new URLSearchParams({ bar: drilldown.bar, district: drilldown.district });
  const base = `/api/dashboard/charts/${drilldown.chart}/records`;
  const list = useQuery({
    queryKey: ["admin", "dashboard", "records", drilldown, page, pageSize],
    queryFn: ({ signal }) => api<RecordsPage>("GET", `${base}?${params}&page=${page}&pageSize=${pageSize}`, undefined, signal),
    placeholderData: keepPreviousData,
  });
  const data = list.data;
  const pagination = {
    current: page, pageSize, total: data?.total ?? 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50],
    onChange: (p: number, size: number) => { setPage(size === pageSize ? p : 1); setPageSize(size); },
  };
  const common = { rowKey: "id", loading: list.isFetching, pagination, scroll: { x: "max-content" }, locale: { emptyText: "Nothing to show here any more." } } as const;

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={onBack} style={{ marginBottom: 16 }}>Back to dashboard</Button>
      <div className="dash-records__head">
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>{data?.title ?? "Loading…"}</h1>
          <div style={{ color: "#555", marginTop: 4 }}>{data ? `${data.total} Total` : " "}</div>
        </div>
        <Button icon={<DownloadOutlined />} href={`${base}?${params}&format=csv`} disabled={!data?.total}>Download Excel (CSV)</Button>
      </div>
      {list.error ? (
        <Alert type="error" showIcon message="Could not load the list." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : data?.kind === "thulir" ? (
        <Table<ThulirRow> {...common} dataSource={data.items} columns={THULIR_COLUMNS} expandable={{ expandedRowRender: thulirDetails }} />
      ) : data?.kind === "membership" ? (
        <Table<MembershipRow> {...common} dataSource={data.items} columns={MEMBERSHIP_COLUMNS} expandable={{ expandedRowRender: membershipDetails }} />
      ) : (
        <Table<SubscriptionRow> {...common} dataSource={data?.kind === "subscription" ? data.items : []} columns={SUBSCRIPTION_COLUMNS} expandable={{ expandedRowRender: subscriptionDetails }} />
      )}
    </div>
  );
}
