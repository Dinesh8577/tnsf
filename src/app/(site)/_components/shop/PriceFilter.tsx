"use client";
import { useRef, useState } from "react";

const fmt = (n: number) => `₹${n.toFixed(2)}`;

/**
 * "Filter by price" widget: a two-handle slider (WooCommerce's jQuery UI slider look) that fills the min/max fields of a
 * GET form. Handles can be dragged or moved with the arrow keys.
 */
export default function PriceFilter({ action, min, max, from, to, hidden }: { action: string; min: number; max: number; from: number; to: number; hidden: [string, string][] }) {
  const [lo, setLo] = useState(from);
  const [hi, setHi] = useState(to);
  const track = useRef<HTMLDivElement>(null);
  const span = Math.max(1, max - min);
  const pct = (v: number) => ((v - min) / span) * 100;
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));

  const drag = (which: "lo" | "hi") => (e: React.PointerEvent) => {
    const el = track.current;
    if (!el) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const v = clamp(min + ((ev.clientX - r.left) / r.width) * span);
      if (which === "lo") setLo(Math.min(v, hi));
      else setHi(Math.max(v, lo));
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const key = (which: "lo" | "hi") => (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    if (which === "lo") setLo(Math.min(clamp(lo + d), hi));
    else setHi(Math.max(clamp(hi + d), lo));
  };

  return (
    <form method="get" action={action}>
      {hidden.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="price_slider_wrapper">
        <div className="price_slider ui-slider ui-slider-horizontal ui-widget ui-widget-content ui-corner-all" ref={track}>
          <div className="ui-slider-range ui-corner-all ui-widget-header" style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} />
          <span className="ui-slider-handle ui-corner-all ui-state-default" role="slider" tabIndex={0} aria-label="Minimum price" aria-valuemin={min} aria-valuemax={max} aria-valuenow={lo} style={{ left: `${pct(lo)}%`, touchAction: "none" }} onPointerDown={drag("lo")} onKeyDown={key("lo")} />
          <span className="ui-slider-handle ui-corner-all ui-state-default" role="slider" tabIndex={0} aria-label="Maximum price" aria-valuemin={min} aria-valuemax={max} aria-valuenow={hi} style={{ left: `${pct(hi)}%`, touchAction: "none" }} onPointerDown={drag("hi")} onKeyDown={key("hi")} />
        </div>
        <div className="price_slider_amount">
          <label className="screen-reader-text" htmlFor="min_price">Min price</label>
          <input type="text" id="min_price" name="min_price" value={lo} readOnly placeholder="Min price" />
          <label className="screen-reader-text" htmlFor="max_price">Max price</label>
          <input type="text" id="max_price" name="max_price" value={hi} readOnly placeholder="Max price" />
          <button type="submit" className="button">Filter</button>
          <div className="price_label">Price: <span className="from">{fmt(lo)}</span> — <span className="to">{fmt(hi)}</span></div>
          <div className="clear" />
        </div>
      </div>
    </form>
  );
}
