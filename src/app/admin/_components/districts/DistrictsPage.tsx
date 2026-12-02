"use client";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Input, Table, Tag, type TableColumnsType, type TableProps } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminList } from "@/app/admin/_hooks/useAdminList";
import { useDebouncedValue } from "@/app/admin/_hooks/useDebouncedValue";
import { api } from "@/app/admin/_lib/apiClient";
import { DISTRICT_LIST_URL, DISTRICT_OPTIONS_KEY, type DistrictOptions, type DistrictRow, type DistrictsPage as DistrictsPageData } from "./types";

type SortBy = "districtCode" | "districtName";

const STYLES = `
.districts-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.districts-search{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap}
.districts-search label{display:block;font-size:13px;color:#444;margin-bottom:4px}
.districts-search .ant-input-search{width:280px;max-width:100%}
.districts-search h2{margin:0 0 4px;font-size:20px}
`;

const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "No data");

const COLUMNS: TableColumnsType<DistrictRow> = [
  { title: "District Code", dataIndex: "districtCode", key: "districtCode", sorter: true, sortDirections: ["descend", "ascend"] },
  { title: "District Name", dataIndex: "districtName", key: "districtName", sorter: true, sortDirections: ["descend", "ascend"] },
  { title: "State Name", key: "stateName", render: (_, r) => r.stateName || "No data" },
  { title: "Status", key: "status", render: (_, r) => <Tag color={r.isActive ? "green" : "default"}>{r.isActive ? "Active" : "Inactive"}</Tag> },
  { title: "Created Date", key: "createdAt", render: (_, r) => formatDate(r.createdAt) },
];

/** The old portal's District List: search by code or name, sort, paging and "Add New District". */
export default function DistrictsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sort, setSort] = useState<{ sortBy?: SortBy; sortOrder?: "asc" | "desc" }>({});
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search);

  const list = useAdminList<DistrictsPageData>("districts", "/api/districts", { search: debounced.trim(), ...sort, page, pageSize });
  const options = useQuery({ queryKey: DISTRICT_OPTIONS_KEY, queryFn: ({ signal }) => api<DistrictOptions>("GET", "/api/districts/options", undefined, signal), staleTime: 60_000 });

  const onTableChange: TableProps<DistrictRow>["onChange"] = (pagination, _filters, sorter) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    const sizeChanged = pagination.pageSize !== pageSize;
    setSort(s?.order ? { sortBy: s.columnKey as SortBy, sortOrder: s.order === "descend" ? "desc" : "asc" } : {});
    setPageSize(pagination.pageSize ?? pageSize);
    setPage(sizeChanged ? 1 : pagination.current ?? 1);
  };

  const total = list.data?.total ?? 0;

  return (
    <div>
      <style>{STYLES}</style>
      <div className="districts-top">
        <div className="districts-search">
          <div>
            <label htmlFor="districts-search">Search by district code or name</label>
            <Input.Search
              id="districts-search" allowClear maxLength={50} placeholder="Search Here" value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <h2>{total} Total</h2>
        </div>
        {options.data?.canCreate && (
          <Button type="primary" onClick={() => router.push(`${DISTRICT_LIST_URL}add/`)}>Add New District</Button>
        )}
      </div>

      {list.error ? (
        <Alert type="error" showIcon message="Could not load the districts." description={list.error.message} action={<Button size="small" onClick={() => list.refetch()}>Try again</Button>} />
      ) : (
        <Table<DistrictRow>
          rowKey="id" columns={COLUMNS} dataSource={list.data?.items ?? []} loading={list.isFetching} onChange={onTableChange}
          scroll={{ x: "max-content" }} showSorterTooltip={{ target: "sorter-icon" }}
          locale={{ emptyText: debounced.trim() ? "No districts start with this code or name. Clear the search to see all districts." : "No districts yet." }}
          pagination={{ current: page, pageSize, total, showSizeChanger: true, pageSizeOptions: [5, 10, 25, 50], align: "end" }}
        />
      )}
    </div>
  );
}
