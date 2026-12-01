"use client";
import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const INTERVAL = 3000;

/**
 * Product row showing `perView` cards (desktop / tablet / phone) that advances one card at a time on its own, pauses
 * while hovered or focused, and stays still for people who prefer reduced motion. Previous / next buttons appear while
 * the section is hovered or a control in it has keyboard focus; on touch screens the row is swiped instead. The row
 * can also be dragged sideways and scrolled with the keyboard. With `rows` above 1, each slide is a column of that many
 * cards (e.g. two rows that slide together). `autoplay` false keeps the cards still (arrows and swiping still work);
 * `cardHeight` / `cardWidth` (px) set the picture height and the card's largest width.
 */
export default function ProductSlider({ children, perView = { d: 3, t: 2, m: 1 }, rows = 1, label, autoplay = true, cardHeight, cardWidth }: { children: ReactNode; perView?: { d: number; t: number; m: number }; rows?: number; label: string; autoplay?: boolean; cardHeight?: number; cardWidth?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);

  /** Moves one card forwards or backwards, wrapping round at either end. */
  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el || el.children.length === 0) return;
    const step = (el.children[0] as HTMLElement).offsetWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const atStart = el.scrollLeft <= 2;
    const left = dir === 1 ? (atEnd ? 0 : el.scrollLeft + step) : atStart ? el.scrollWidth : el.scrollLeft - step;
    el.scrollTo({ left, behavior: "smooth" });
  };

  useEffect(() => {
    if (!autoplay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!paused.current && !document.hidden) move(1);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [autoplay]);

  const items = Children.toArray(children);
  const slides = rows > 1 ? Array.from({ length: Math.ceil(items.length / rows) }, (_, i) => <div key={i} className="gr-slider-item tnsf-slider-col">{items.slice(i * rows, i * rows + rows)}</div>) : items;
  const style = { "--pv-d": perView.d, "--pv-t": perView.t, "--pv-m": perView.m, ...(cardHeight ? { "--tnsf-card-h": `${cardHeight}px` } : {}), ...(cardWidth ? { "--tnsf-card-w": `${cardWidth}px` } : {}) } as CSSProperties;
  const pause = (v: boolean) => () => { paused.current = v; };
  return (
    <div className="gr-product-store-slider-2 tnsf-slider" style={style} role="region" aria-roledescription="carousel" aria-label={label} onMouseEnter={pause(true)} onMouseLeave={pause(false)} onFocus={pause(true)} onBlur={pause(false)}>
      <div className="tnsf-slider-track" ref={track} tabIndex={0}>{slides}</div>
      <button type="button" className="tnsf-slider-nav tnsf-slider-prev" aria-label={`Previous: ${label}`} onClick={() => move(-1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
      <button type="button" className="tnsf-slider-nav tnsf-slider-next" aria-label={`Next: ${label}`} onClick={() => move(1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
    </div>
  );
}
