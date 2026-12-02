"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import ChartCard from "./ChartCard";
import RecordsView from "./RecordsView";
import { ALL_DISTRICTS, type ChartName, type District, type Drilldown } from "./types";

// The old portal's chart colours, kept so the dashboard looks the same.
const STATUS_COLORS = ["#FFC107", "#FF5722", "#4CAF50"];
const CHARTS: { chart: ChartName; title: string; noun: string; colors: string[] }[] = [
  { chart: "subscription-status", title: "Subscription Status", noun: "subscriptions", colors: STATUS_COLORS },
  { chart: "expiring", title: "Expiring Subscriptions", noun: "subscriptions expiring", colors: ["#E91E63", "#00BCD4", "#9C27B0", "#FF9800", "#4CAF50", "#3F51B5"] },
  { chart: "thulir", title: "Thulir Members", noun: "Thulir members", colors: STATUS_COLORS },
  { chart: "membership", title: "TNSF Membership", noun: "members", colors: STATUS_COLORS },
  {
    chart: "topics", title: "Subscription Analytics", noun: "subscriptions",
    colors: ["#007bff", "#28a745", "#6c757d", "#2caffe", "#544fc5", "#00e272", "#fe6a35", "#6b8abc", "#d568fb", "#2ee0ca", "#fa4b42", "#feb56a", "#91e8e1"],
  },
];

const STYLES = `
.dash-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem}
.dash-card{height:350px;box-shadow:0 1px 8px rgb(124,124,124);border-radius:8px;background:#fff;padding:20px;display:flex;flex-direction:column;min-width:0}
.dash-card__head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}
.dash-card__title{margin:0;font-size:20px;font-weight:600;color:#000}
.dash-card__filter{width:10rem;flex-shrink:0}
.dash-card__body{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
.dash-card__body>.ant-alert{width:100%}
.dash-chart{display:grid;grid-template-columns:18px 32px minmax(0,1fr);width:100%;height:100%}
.dash-chart__axis-title{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font-size:12px;color:#000;height:calc(100% - 48px)}
.dash-chart__ticks{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;padding-right:6px;font-size:12px;color:#000;height:calc(100% - 48px);margin-top:-7px}
.dash-chart__scroll{overflow-x:auto;overflow-y:hidden;height:100%}
.dash-chart__body{display:flex;flex-direction:column;height:100%}
.dash-chart__plot{position:relative;flex:1;display:flex;align-items:flex-end;border-bottom:1px solid rgba(0,0,0,.1);background:linear-gradient(rgba(0,0,0,.02),rgba(0,0,0,0))}
.dash-chart__grid{position:absolute;left:0;right:0;border-top:1px solid rgba(0,0,0,.1);pointer-events:none}
.dash-chart__slot{position:relative;flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.dash-chart__value{font-size:12px;font-weight:500;color:#000;margin-bottom:2px}
.dash-chart__bar{width:40px;max-width:80%;min-height:0;border:0;border-radius:8px 8px 0 0;cursor:pointer;padding:0;transition:filter .15s ease-out}
.dash-chart__bar:hover:not(:disabled){filter:brightness(1.2)}
.dash-chart__bar:focus-visible{outline:2px solid #003563;outline-offset:2px}
.dash-chart__bar:disabled{cursor:default}
.dash-chart__labels{display:flex;height:48px;padding-top:6px}
.dash-chart__labels>span{flex:1;text-align:center;font-size:12px;color:#000;line-height:1.25;overflow-wrap:anywhere;padding:0 2px;overflow:hidden}
.dash-records__head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.dash-details{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:#fafafa}
.dash-detail{display:flex;flex-wrap:wrap;align-items:center;gap:5px;font-size:14px;background:#f0f0f0;border:1px solid #eee;border-radius:6px;padding:8px;overflow-wrap:anywhere}
.dash-detail--pending{border-left:5px solid rgb(249,105,105)}
.dash-detail--done{border-left:5px solid rgb(54,243,54)}
.dash-detail--edit{grid-column:1/-1;background:#fff}
@media (max-width:1024px){.dash-grid{grid-template-columns:minmax(0,1fr)}}
@media (max-width:768px){.dash-details{grid-template-columns:minmax(0,1fr)}}
@media (max-width:480px){.dash-card{padding:14px}.dash-card__head{flex-direction:column}.dash-card__filter{width:100%}}
@media (prefers-reduced-motion:reduce){.dash-chart__bar{transition:none}}
`;

/** The admin dashboard: subscription, Thulir and membership charts. Choosing a bar lists the records behind it. */
export default function DashboardPage() {
  const [drilldown, setDrilldown] = useState<Drilldown | null>(null);
  // Kept here so each chart keeps its district when the admin comes back from a list.
  const [picked, setPicked] = useState<Partial<Record<ChartName, string>>>({});
  // One shared request for every chart's district filter; a failure just leaves "All districts".
  const districts = useQuery({ queryKey: ["admin", "dashboard", "districts"], queryFn: ({ signal }) => api<District[]>("GET", "/api/dashboard/districts", undefined, signal), staleTime: 5 * 60_000 });

  return (
    <div>
      <style>{STYLES}</style>
      {drilldown ? (
        <RecordsView drilldown={drilldown} onBack={() => setDrilldown(null)} />
      ) : (
        <>
          <h1 style={{ margin: "0 0 16px", fontSize: 22 }}>Dashboard</h1>
          <div className="dash-grid">
            {CHARTS.map((c) => {
              const district = picked[c.chart] ?? ALL_DISTRICTS;
              return (
                <ChartCard
                  key={c.chart}
                  {...c}
                  districts={districts.data ?? []}
                  district={district}
                  onDistrictChange={(d) => setPicked((p) => ({ ...p, [c.chart]: d }))}
                  onSelect={(bar) => setDrilldown({ chart: c.chart, bar: bar.key, district })}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
