"use client";
import { useEffect } from "react";

/** Plays Elementor entrance animations (`.elementor-invisible` + `data-settings`) when an element scrolls into view. */
export default function ElementorAnimate() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".elementor-invisible[data-settings]"));
    if (nodes.length === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const play = (el: HTMLElement) => {
      let cfg: { animation?: string; animation_delay?: number } = {};
      try {
        cfg = JSON.parse(el.dataset.settings || "{}");
      } catch {
        /* ignore */
      }
      const show = () => {
        el.classList.remove("elementor-invisible");
        if (!reduce && cfg.animation) el.classList.add("animated", cfg.animation);
      };
      if (cfg.animation_delay && !reduce) setTimeout(show, cfg.animation_delay);
      else show();
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            play(e.target as HTMLElement);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return null;
}
