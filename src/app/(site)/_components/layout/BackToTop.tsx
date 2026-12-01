"use client";
import { useEffect, useRef, useState } from "react";

const LENGTH = 307.919; // circumference of the ring path, as in the theme

/** The theme's round "back to top" button with a progress ring that fills as the page is scrolled. */
export default function BackToTop() {
  const path = useRef<SVGPathElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      if (path.current) path.current.style.strokeDashoffset = String(LENGTH - (max > 0 ? (y * LENGTH) / max : 0));
      setActive(y > 50);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className={`progress-wrap${active ? " active-progress" : ""}`}
      role="button"
      tabIndex={active ? 0 : -1}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.scrollTo({ top: 0 });
        }
      }}
    >
      <svg className="progress-circle svg-content" width="100%" height="100%" viewBox="-1 -1 102 102" aria-hidden="true">
        <path ref={path} d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" style={{ strokeDasharray: `${LENGTH}, ${LENGTH}`, strokeDashoffset: LENGTH, transition: "stroke-dashoffset 10ms linear" }} />
      </svg>
    </div>
  );
}
