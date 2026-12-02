"use client";
import { DownOutlined, FileExcelOutlined, FilePdfOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Alert, App, Button, Dropdown, Input, Select, Table, Tag, Tooltip, type TableColumnsType, type TableProps } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { listParams, useAdminList } from "@/app/admin/_hooks/useAdminList";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { ApiFailure, api } from "@/app/admin/_lib/apiClient";
import { USER_OPTIONS_KEY, type UserOptions, type UserRow, type UsersPage as UsersPageData } from "./types";

type SortBy = "name" | "email" | "roleName" | "phoneNumber";

const STYLES = `
.users-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.users-top h2{margin:0;font-size:20px}
.users-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.users-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
.users-filters label{display:block;font-size:13px;color:#444;margin-bottom:4px}
@media (max-width:900px){.users-filters{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.users-filters{grid-template-columns:minmax(0,1fr)}}
`;

function Districts({ districts }: { districts: UserRow["districts"] }) {
  if (districts.length === 0) return <span>No data</span>;
  const [first, ...rest] = districts;
  return (
    <>
      <Tag>{first.name}</Tag>
      {rest.length > 0 && (
        <Tooltip title={rest.map((d) => d.name).join(", ")}>
          <Tag style={{ cursor: "default" }}>+{rest.length} more</Tag>
        </Tooltip>
      )}
    </>
  );
}

const COLUMNS: TableColumnsType<UserRow> = [
  { title: "Name", dataIndex: "name", key: "name", sorter: true },
  { title: "Email", dataIndex: "email", key: "email", sorter: true },
  { title: "Role", dataIndex: "roleName", key: "roleName", sorter: true },
  {
    title: "Type", key: "type",
    render: (_, r) => (
      <>
        <Tag color={r.type === "staff" ? "purple" : r.type === "member" ? "green" : "blue"}>{r.type === "staff" ? "Staff" : r.type === "member" ? "Member" : "Customer"}</Tag>
        {r.membershipNumber && <div style={{ fontSize: 12, color: "#666" }}>{r.membershipNumber}</div>}
      </>
    ),
  },
  { title: "Phone Number", dataIndex: "phoneNumber", key: "phoneNumber", sorter: true },
  { title: "Status", key: "status", render: (_, r) => <Tag color={r.isActive ? "green" : "default"}>{r.isActive ? "Active" : "Inactive"}</Tag> },
  { title: "State", key: "state", render: (_, r) => r.stateName || "No data" },
  { title: "District", key: "districts", render: (_, r) => <Districts districts={r.districts} /> },
];

/** Downloads the export through fetch so a failure shows the server's message instead of a broken file. */
async function download(url: string): Promise<void> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new ApiFailure(json?.errorMessage || "Could not create the file. Please try again.", res.status);
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "users";
  const href = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
  URL.revokeObjectURL(href);
}

/** The old portal's users list: the users the viewer looks after, with search, district filter, exports and "Add New User". */
export default function UsersPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ sortBy?: SortBy; sortOrder?: "asc" | "desc" }>({});
  const [search, setSearch] = useState({ name: "", email: "", phoneNumber: "" });
  const [districtId, setDistrictId] = useState<string | undefined>();
  const [type, setType] = useState<string | undefined>();
  const [exporting, setExporting] = useState<"xlsx" | "pdf" | null>(null);
  const debounced = useDebouncedValue(search);

  const filters = { ...debounced, districtId, type, ...sort };
  const list = useAdminList<UsersPageData>("users", "/api/users", { ...filters, page, pageSize });
  const options = useQuery({ queryKey: USER_OPTIONS_KEY, queryFn: ({ signal }) => api<UserOptions>("GET", "/api/users/options", undefined, signal), staleTime: 60_000 });

  const setFilter = (patch: Partial<typeof search>) => { setSearch((s) => ({ ...s, ...patch })); setPage(1); };
  const onTableChange: TableProps<UserRow>["onChange"] = (pagination, _filters, sorter) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    const nextSort = s?.order ? { sortBy: s.columnKey as SortBy, sortOrder: s.order === "descend" ? "desc" as const : "asc" as const } : {};
    const sizeChanged = pagination.pageSize !== pageSize;
    setSort(nextSort);
    setPageSize(pagination.pageSize ?? pageSize);
    setPage(sizeChanged ? 1 : pagination.current ?? 1);
  };
  const exportAs = async (format: "xlsx" | "pdf") => {
    setExporting(format);
    try {
      await download(`/api/users/export?${listParams({ ...filters, format })}`);
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Could not create the file. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  const roles = options.data?.roles;
  const addItems = [
    ...(roles?.state.length ? [{ key: "state", label: "State" }] : []),
    ...(roles?.district.length ? [{ key: "district", label: "District" }] : []),
  ];
  const total = list.data?.total ?? 0;

  return (
    <div>
      <style>{STYLES}</style>
      <div className="users-top">
        <h2>{total} Total</h2>
        <div className="users-actions">
          <Tooltip title="Download Excel">
            <Button icon={<FileExcelOutlined />} aria-label="Download Excel" loading={exporting === "xlsx"} disabled={!total || exporting !== null} onClick={() => void exportAs("xlsx")} />
          </Tooltip>
          <Tooltip title="Download PDF">
            <Button icon={<FilePdfOutlined />} aria-label="Download PDF" loading={exporting === "pdf"} disabled={!total || exporting !== null} onClick={() => void exportAs("pdf")} />
          </Tooltip>
          {options.data?.canCreate && addItems.length > 0 && (
            <Dropdown trigger={["click"]} menu={{ items: addItems, onClick: ({ key }) => router.push(`/admin/website/users/add-${key}/`) }}>
              <Button type="primary">Add New User <DownOutlined /></Button>
            </Dropdown>
          )}
        </div>
      </div>

      <div className="users-filters">
        <div>
          <label htmlFor="users-name">Name</label>
          <Input id="users-name" allowClear maxLength={100} value={search.name} onChange={(e) => setFilter({ name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="users-email">Email</label>
          <Input id="users-email" allowClear maxLength={100} value={search.email} onChange={(e) => setFilter({ email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="users-phone">Phone Number</label>
          <Input id="users-phone" allowClear maxLength={100} value={search.phoneNumber} onChange={(e) => setFilter({ phoneNumber: e.target.value })} />
        </div>
        <div>
          <label htmlFor="users-district">District</label>
          <Select
            id="users-district" allowClear showSearch optionFilterProp="label" placeholder="All districts" style={{ width: "100%" }}
            value={districtId} onChange={(v) => { setDistrictId(v); setPage(1); }}
            loading={options.isPending} options={options.data?.districts.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>
        {options.data?.role === "SUPER_ADMIN" && (
          <div>
            <label htmlFor="users-type">Type</label>
            <Select
              id="users-type" allowClear placeholder="Staff, customers and members" style={{ width: "100%" }}
              value={type} onChange={(v) => { setType(v); setPage(1); }}
              options={[{ value: "staff", label: "Staff" }, { value: "customer", label: "Customers" }, { value: "member", label: "Members" }]}
            />
          </div>
        )}
      </div>

      {list.error ? (
        <Alert type="error" showIcon message="Could not load the users." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<UserRow>
          rowKey="id" columns={COLUMNS} dataSource={list.data?.items ?? []} loading={list.isFetching} onChange={onTableChange}
          scroll={{ x: "max-content" }} showSorterTooltip={{ target: "sorter-icon" }}
          locale={{ emptyText: Object.values(debounced).some(Boolean) || districtId || type ? "No users match these filters. Clear a filter to see more." : "No users yet." }}
          pagination={{ current: page, pageSize, total, showSizeChanger: true, pageSizeOptions: [5, 10, 20, 50] }}
        />
      )}
    </div>
  );
}
