"use client";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Empty, Select, Spin } from "antd";
import { api } from "@/app/admin/_lib/apiClient";
import BarChart from "./BarChart";
import { ALL_DISTRICTS, type ChartBar, type ChartData, type ChartName, type District } from "./types";

type Props = {
  chart: ChartName;
  title: string;
  noun: string;
  colors: string[];
  districts: District[];
  district: string;
  onDistrictChange: (district: string) => void;
  onSelect: (bar: ChartBar) => void;
};

/** One dashboard chart in its card, with its own district filter. Choosing a bar opens the records behind it. */
export default function ChartCard({ chart, title, noun, colors, districts, district, onDistrictChange, onSelect }: Props) {
  const data = useQuery({
    queryKey: ["admin", "dashboard", "chart", chart, district],
    queryFn: ({ signal }) => api<ChartData>("GET", `/api/dashboard/charts/${chart}?district=${encodeURIComponent(district)}`, undefined, signal),
  });
  const isEmpty = !!data.data && data.data.bars.every((b) => b.count === 0);

  return (
    <section className="dash-card" aria-labelledby={`dash-${chart}`}>
      <header className="dash-card__head">
        <h2 id={`dash-${chart}`} className="dash-card__title">{title}</h2>
        <Select
          className="dash-card__filter"
          value={district}
          onChange={onDistrictChange}
          aria-label={`District for ${title}`}
          showSearch
          optionFilterProp="label"
          popupMatchSelectWidth={false}
          options={[{ value: ALL_DISTRICTS, label: "All districts" }, ...districts.map((d) => ({ value: d.id, label: d.name }))]}
        />
      </header>
      <div className="dash-card__body">
        {data.isPending ? (
          <Spin aria-label={`Loading ${title}`} />
        ) : data.error ? (
          <Alert type="error" showIcon message={`Could not load ${title}.`} description={data.error.message} action={<Button size="small" onClick={() => data.refetch()}>Try again</Button>} />
        ) : isEmpty ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={district === ALL_DISTRICTS ? `No ${noun} yet.` : `No ${noun} in this district.`} />
        ) : (
          <BarChart bars={data.data.bars} colors={colors} noun={noun} onSelect={onSelect} />
        )}
      </div>
    </section>
  );
}
