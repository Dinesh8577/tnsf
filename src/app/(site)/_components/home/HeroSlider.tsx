"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HERO_DELAY, HERO_GRID, HERO_SLIDES, type HeroSlide, type Per } from "@/utils/data/heroSlides";

/**
 * The home page hero: five photo slides, each with a gradient card, a coloured label and a quote, changing every 9 s
 * with bullets at the bottom-left. It reproduces the Revolution Slider "Slider 21" of the current site (sizes and
 * positions are generated from its settings by scripts/gen-hero.mjs). Layout scales like the original: a fixed design
 * grid per breakpoint (1320 / 1024 / 778 / 480 px wide), shrunk proportionally on narrower screens.
 */
const BPS: { k: keyof Per<number>; q: string }[] = [
  { k: "d", q: "(min-width: 1240px)" },
  { k: "n", q: "(min-width: 1024px) and (max-width: 1239.98px)" },
  { k: "t", q: "(min-width: 778px) and (max-width: 1023.98px)" },
  { k: "m", q: "(max-width: 777.98px)" },
];

const radius = (r: (string | number)[]) => r.map((v) => (typeof v === "number" ? `${v}px` : v)).join(" ");

function buildCss(slides: HeroSlide[]): string {
  let css = `
.hero{position:relative;width:100%;overflow:hidden;height:calc(var(--gh) * var(--u));--gx:max(0px, calc((100% - var(--gw) * var(--u)) / 2));background:#fff}
.hero .hs{position:absolute;inset:0;opacity:0;visibility:hidden;z-index:0;transition:opacity 0s linear 1s,visibility 0s linear 1s}
.hero .hs.on{opacity:1;visibility:visible;z-index:1;transition:none;animation:heroFade 1s ease both}
@keyframes heroFade{from{opacity:0}to{opacity:1}}
.hero:not(.go) .hs.on{opacity:0;animation:none}
.hero .hbg{position:absolute;inset:0;background-repeat:no-repeat;background-size:cover}
.hero .hl{position:absolute;margin:0}
.hero .hshape{right:calc(var(--gx) + var(--x) * var(--u));top:calc(50% + var(--y) * var(--u));width:calc(var(--w) * var(--u));height:calc(var(--h) * var(--u));transform:translateY(-50%);z-index:5}
.hero .hquote{right:calc(var(--gx) + var(--x) * var(--u));top:calc(50% + var(--y) * var(--u));width:calc(var(--w) * var(--u));transform:translateY(-50%);z-index:7;color:#fff;font-family:"League Spartan",sans-serif;font-weight:700;font-size:calc(var(--fs) * var(--u));line-height:calc(var(--lh) * var(--u));white-space:normal}
.hero .hlabel{left:calc(50% + var(--x) * var(--u));top:calc(50% + var(--y) * var(--u));transform:translate(-50%,-50%);z-index:6;color:#fff;font-family:"League Spartan",sans-serif;font-size:calc(var(--fs) * var(--u));line-height:calc(var(--lh) * var(--u));text-transform:uppercase;white-space:nowrap}
.hero .hlabel .hin{width:auto;height:auto;padding:calc(var(--pt) * var(--u)) calc(var(--pr) * var(--u)) calc(var(--pb) * var(--u)) calc(var(--pl) * var(--u))}
@keyframes heroIn{from{translate:var(--from) 0}to{translate:0 0}}
@keyframes heroMask{from{translate:100% 0}to{translate:0 0}}
/* The label layer sets no ease or start opacity, so the Revolution Slider defaults apply: power3.inOut, fading in from 0. */
@keyframes heroInFade{from{translate:var(--from) 0;opacity:0}to{translate:0 0;opacity:1}}
.hero .hl{overflow:hidden}
.hero .hin{display:block;width:100%;height:100%;color:inherit;font:inherit;letter-spacing:inherit}
.hero.go .hs.on .hshape{animation:heroMask 1.5s cubic-bezier(.215,.61,.355,1) .3s both}
.hero.go .hs.on .hshape .hin{animation:heroIn 1.5s cubic-bezier(.215,.61,.355,1) .3s both;--from:-175%}
.hero.go .hs.on .hquote{animation:heroMask 1.5s cubic-bezier(.215,.61,.355,1) .6s both}
.hero.go .hs.on .hquote .hin{animation:heroIn 1.5s cubic-bezier(.215,.61,.355,1) .6s both;--from:-175%}
.hero.go .hs.on .hlabel .hin{animation:heroInFade 1.5s cubic-bezier(.645,.045,.355,1) .5s both;--from:-100%}
.hero .hbullets{position:absolute;z-index:20;left:calc(var(--gx) + 40 * var(--u));bottom:calc(30 * var(--u));display:flex;gap:5px}
.hero .hbullets button{width:16px;height:16px;padding:0;border-radius:50%;border:2px solid #fff;background:transparent;cursor:pointer;box-sizing:border-box}
.hero .hbullets button[aria-current="true"]{background:#fff}
.hero .hbullets button:focus-visible{outline:3px solid #ffb41b;outline-offset:2px}
@media (max-width:777.98px){.hero .hbullets{display:none}}
@media (prefers-reduced-motion: reduce){.hero .hs,.hero .hs.on{transition:none;animation:none}.hero .hs.on .hl,.hero .hs.on .hl .hin{animation:none}}
`;
  for (const { k, q } of BPS) {
    css += `@media ${q}{.hero{--gw:${HERO_GRID.w[k]};--gh:${HERO_GRID.h[k]};--u:min(1px, calc(100vw / ${HERO_GRID.w[k]}))}`;
    slides.forEach((s, i) => {
      css += `.hs${i} .hshape{--x:${s.shape.x[k]};--y:${s.shape.y[k]};--w:${s.shape.w![k]};--h:${s.shape.h![k]}}`;
      css += `.hs${i} .hquote{--x:${s.quote.x[k]};--y:${s.quote.y[k]};--w:${s.quote.w![k]};--fs:${s.quote.fontSize[k]};--lh:${s.quote.lineHeight[k]}}`;
      const p = s.label.padding[k];
      css += `.hs${i} .hlabel{--x:${s.label.x[k]};--y:${s.label.y[k]};--fs:${s.label.fontSize[k]};--lh:${s.label.lineHeight[k]};--pt:${p[0]};--pr:${p[1]};--pb:${p[2]};--pl:${p[3]}}`;
    });
    css += "}";
  }
  slides.forEach((s, i) => {
    css += `.hs${i} .hshape .hin{background:${s.shape.background};border-radius:${radius(s.shape.radius)}}.hs${i} .hlabel .hin{background:${s.label.background};border-radius:${s.label.radius}}.hs${i} .hbg{background-image:url("${s.image}");background-position:${s.position}}`;
  });
  return css;
}

export default function HeroSlider({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const CSS = useMemo(() => buildCss(slides), [slides]);
  const [active, setActive] = useState(0);
  const [go, setGo] = useState(false); // animations start once the page is interactive, like the Revolution Slider
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // no automatic movement
    timer.current = setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % slides.length);
    }, HERO_DELAY);
  }, [slides.length]);

  useEffect(() => {
    setGo(true);
    start();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [start]);

  return (
    <section className={`hero${go ? " go" : ""}`} aria-roledescription="carousel" aria-label="Featured">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <noscript><style>{".hero:not(.go) .hs.on{opacity:1}"}</style></noscript>
      {slides.map((s, i) => (
        <div key={i} className={`hs hs${i}${i === active ? " on" : ""}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} aria-hidden={i !== active}>
          <div className="hbg" />
          <div className="hl hshape"><span className="hin" /></div>
          <div className="hl hlabel"><span className="hin">{s.label.text}</span></div>
          <div className="hl hquote"><span className="hin">{s.quote.text}</span></div>
        </div>
      ))}
      <div className="hbullets">
        {slides.map((s, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === active}
            onClick={() => {
              setActive(i);
              start();
            }}
          />
        ))}
      </div>
    </section>
  );
}
