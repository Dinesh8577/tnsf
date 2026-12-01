"use client";
import { createElement } from "react";

type MarqueeEl = HTMLElement & { stop: () => void; start: () => void };

/** The scrolling notice strip above the header (a native <marquee>, as on the current site; it stops on hover). */
export default function Marquee({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="runtext-container">
    <div className="main-runtext">
      {createElement(
        "marquee",
        {
          direction: "",
          scrolldelay: 85,
          onMouseOver: (e: React.MouseEvent) => (e.currentTarget as MarqueeEl).stop?.(),
          onMouseOut: (e: React.MouseEvent) => (e.currentTarget as MarqueeEl).start?.(),
        },
        <div className="holder">
          <div className="text-container">
            <a className="fancybox" href="#">
              {text}
            </a>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
