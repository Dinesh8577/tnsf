"use client";
import { Tooltip } from "antd";
import type { ChartBar } from "./types";

const TICKS = 4;

/** The smallest whole-number axis top above `max` that splits into TICKS equal whole steps. */
function axisTop(max: number): number {
  const step = Math.max(1, Math.ceil(max / TICKS));
  return step * TICKS;
}

/**
 * A column chart, one coloured bar per category with its count above it. Each bar with records is a button that opens
 * them; the axis labels name every bar, so colour never carries the meaning alone.
 */
export default function BarChart({ bars, colors, noun, onSelect }: { bars: ChartBar[]; colors: string[]; noun: string; onSelect: (bar: ChartBar) => void }) {
  const top = axisTop(Math.max(...bars.map((b) => b.count)));
  const ticks = Array.from({ length: TICKS + 1 }, (_, i) => (top / TICKS) * (TICKS - i));

  return (
    <div className="dash-chart">
      <div className="dash-chart__axis-title" aria-hidden="true">Count</div>
      <div className="dash-chart__ticks" aria-hidden="true">
        {ticks.map((t) => <span key={t}>{t}</span>)}
      </div>
      <div className="dash-chart__scroll">
        <div className="dash-chart__body" style={{ minWidth: bars.length * 64 }}>
          <div className="dash-chart__plot">
            {ticks.map((t) => <div key={t} className="dash-chart__grid" style={{ bottom: `${(t / top) * 100}%` }} />)}
            {bars.map((bar, i) => (
              <div key={bar.key} className="dash-chart__slot">
                <span className="dash-chart__value">{bar.count}</span>
                <Tooltip title={`${bar.label}: ${bar.count}`}>
                  <button
                    type="button"
                    className="dash-chart__bar"
                    style={{ height: `${(bar.count / top) * 100}%`, background: colors[i % colors.length] }}
                    disabled={bar.count === 0}
                    aria-label={`${bar.label}: ${bar.count} ${noun}${bar.count ? ". Show the list" : ""}`}
                    onClick={() => onSelect(bar)}
                  />
                </Tooltip>
              </div>
            ))}
          </div>
          <div className="dash-chart__labels" aria-hidden="true">
            {bars.map((bar) => <span key={bar.key}>{bar.label}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
