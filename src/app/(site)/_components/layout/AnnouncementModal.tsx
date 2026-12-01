"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type SiteAnnouncement = { id: string; title: string; layout: "image-text" | "image" | "text"; message: string; image: string; linkLabel: string; linkHref: string };

// Set once a visitor has seen the announcements in this browser session, so other pages do not repeat them.
const SEEN_KEY = "tnsf-announcement-seen";
/** Image-only pop-up: as large as fits 760px wide and 80% of the screen height, keeping the picture's aspect ratio. */
const imageOnlyWidth = (ratio: number) => `min(760px, calc(100vw - 52px), calc(80vh * ${ratio}))`;

const CSS = `
.tnsf-ann{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}
.tnsf-ann__box{position:relative;width:100%;max-width:560px;max-height:calc(100vh - 32px);overflow-x:hidden;overflow-y:auto;background:#fff;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
/* overflow-x:hidden: while the × turns, its corners briefly reach past the edge; a sideways scrollbar would flash in and
   out and make the pop-up flicker. */
.tnsf-ann__box--split{max-width:880px}
.tnsf-ann__img{display:block;width:100%;height:auto;max-height:60vh;object-fit:contain;background:#f4f4f4;border-radius:10px 10px 0 0}
/* Image only: the pop-up takes the picture's shape (its aspect ratio, not its pixel size), with a 10px border all round;
   the size comes from imageOnlyWidth() once the picture's shape is known. */
.tnsf-ann__box.tnsf-ann__box--image{width:auto;max-width:calc(100vw - 32px);padding:10px}
.tnsf-ann__box--image .tnsf-ann__img{width:auto;max-width:100%;height:auto;max-height:calc(100vh - 52px);margin:0 auto;background:none;border-radius:6px}
.tnsf-ann__imglink{display:block;border-radius:6px}
.tnsf-ann__imglink:focus-visible{outline:3px solid #ffb400;outline-offset:-3px}
.tnsf-ann__body{padding:22px 24px 24px}
.tnsf-ann__title{margin:0 0 10px;padding-right:36px;font-size:22px;line-height:1.3;color:var(--title-color,#111)}
.tnsf-ann__msg{margin:0 0 16px;white-space:pre-line;color:#555}
.tnsf-ann__close{position:absolute;top:10px;right:10px;z-index:2;width:40px;height:40px;border:0;border-radius:0;background:transparent;color:#111;font-size:28px;line-height:40px;cursor:pointer;text-shadow:0 0 2px #fff,0 0 4px #fff,0 0 8px #fff}
/* The × turns a quarter-turn and grows a little when pointed at or focused (still for reduced motion). */
.tnsf-ann__close{transition:transform .25s ease,color .2s}
.tnsf-ann__close:hover,.tnsf-ann__close:focus-visible{transform:rotate(90deg) scale(1.15);color:var(--base-color,#003366)}
@media (prefers-reduced-motion:reduce){.tnsf-ann__close{transition:none}.tnsf-ann__close:hover,.tnsf-ann__close:focus-visible{transform:none}}
/* On opening, focus goes to the pop-up itself (so keyboard and screen-reader users are inside it) without a ring. */
.tnsf-ann__box:focus{outline:none}
.tnsf-ann__btn{display:inline-block;padding:12px 26px;border-radius:30px;background:var(--base-color,#003366);color:#fff!important;font-weight:600}
/* Several at once: the "n / total" count (bottom left) and the Next button (bottom right; Close on the last one) float over
   the bottom of the content, shown while the pop-up is hovered or has keyboard focus (always on touch screens). */
.tnsf-ann__nav{position:absolute;left:12px;right:12px;bottom:12px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0;background:transparent;opacity:0;pointer-events:none;transition:opacity .2s}
.tnsf-ann__box:hover .tnsf-ann__nav,.tnsf-ann__nav:focus-within{opacity:1;pointer-events:auto}
@media (hover:none){.tnsf-ann__nav{opacity:1;pointer-events:auto}}
@media (prefers-reduced-motion:reduce){.tnsf-ann__nav{transition:none}}
.tnsf-ann__box--multi .tnsf-ann__body{padding-bottom:76px}
.tnsf-ann__step{min-width:44px;height:40px;padding:0 20px;border:0;border-radius:20px;background:var(--base-color,#003366);color:#fff;font-weight:700;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25);transition:filter .2s}
.tnsf-ann__step:hover{filter:brightness(1.15)}
.tnsf-ann__count{font-weight:700;color:#111;text-shadow:0 0 2px #fff,0 0 4px #fff,0 0 8px #fff}
.tnsf-ann__close:focus-visible,.tnsf-ann__btn:focus-visible,.tnsf-ann__step:focus-visible{outline:3px solid #ffb400;outline-offset:2px}
/* Image with text: the picture on the left, the title, message and button on the right; stacked on phones. */
@media (min-width:700px){
  .tnsf-ann__split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}
  .tnsf-ann__split .tnsf-ann__img{height:100%;max-height:70vh;border-radius:10px 0 0 0}
  .tnsf-ann__split .tnsf-ann__body{padding:28px 28px 28px 24px}
}
@media (prefers-reduced-motion:no-preference){.tnsf-ann{animation:tnsfAnnFade .25s ease both}}
@keyframes tnsfAnnFade{from{opacity:0}to{opacity:1}}
`;

function seenThisVisit(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false; // storage blocked: treat every page as the first
  }
}
function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage blocked: nothing to remember */
  }
}

/** One announcement inside the pop-up, laid out as the editor chose. */
function Slide({ a, close }: { a: SiteAnnouncement; close: () => void }) {
  const [ratio, setRatio] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const measure = () => { const i = imgRef.current; if (i && i.naturalWidth && i.naturalHeight) setRatio(i.naturalWidth / i.naturalHeight); };
  // A cached picture may finish loading before React attaches onLoad.
  useEffect(() => { if (imgRef.current?.complete) measure(); }, []);
  const external = /^https?:\/\//i.test(a.linkHref);
  const linkProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const showImage = a.layout !== "text" && Boolean(a.image);
  const imageOnly = a.layout === "image" && showImage;
  const picture = (
    <img
      ref={imgRef}
      className="tnsf-ann__img"
      src={a.image}
      alt={imageOnly ? a.title : ""}
      onLoad={measure}
      style={imageOnly && ratio ? { width: imageOnlyWidth(ratio), maxWidth: "none", height: "auto", maxHeight: "none" } : undefined}
    />
  );

  if (imageOnly) {
    // The whole picture is the link; following it closes the pop-up.
    return a.linkHref ? <a className="tnsf-ann__imglink" href={a.linkHref} aria-label={`${a.title}${a.linkLabel ? `: ${a.linkLabel}` : ""}`} {...linkProps} onClick={close}>{picture}</a> : picture;
  }
  const body = (
    <div className="tnsf-ann__body">
      <h2 id="tnsf-ann-title" className="tnsf-ann__title">{a.title}</h2>
      {a.message && <p className="tnsf-ann__msg">{a.message}</p>}
      {a.linkHref && <a className="tnsf-ann__btn" href={a.linkHref} {...linkProps} onClick={close}>{a.linkLabel || "Read more"}</a>}
    </div>
  );
  return showImage ? <div className="tnsf-ann__split">{picture}{body}</div> : body;
}

/**
 * The editor's pop-up announcements (a new feature; the WordPress site had none). Opens on the first page of a visit and
 * every time the home page loads. With several showing at once, Next (or the arrow keys) steps through them with an
 * "n / total" count; on the last one the button closes the pop-up. Closes with the × button, Escape or a click outside;
 * focus stays inside while open.
 */
export default function AnnouncementModal({ announcements }: { announcements: SiteAnnouncement[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const total = announcements.length;

  useEffect(() => {
    if (pathname === "/" || !seenThisVisit()) {
      markSeen();
      setIndex(0);
      setOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, total - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      if (e.key !== "Tab" || !boxRef.current) return;
      // Keep Tab inside the dialog.
      const items = [...boxRef.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")];
      const first = items[0], last = items[items.length - 1];
      if (document.activeElement === boxRef.current) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [open, total]);

  if (!open || total === 0) return null;
  const a = announcements[Math.min(index, total - 1)];
  const close = () => setOpen(false);
  const imageOnly = a.layout === "image" && Boolean(a.image);
  // One width for the whole set, so stepping through does not make the pop-up jump: wide when any has picture + text.
  const wide = announcements.some((x) => x.layout === "image-text" && Boolean(x.image));
  return (
    <div className="tnsf-ann" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <style>{CSS}</style>
      <div
        ref={boxRef}
        tabIndex={-1}
        className={`tnsf-ann__box${imageOnly ? " tnsf-ann__box--image" : ""}${wide ? " tnsf-ann__box--split" : ""}${total > 1 ? " tnsf-ann__box--multi" : ""}`}
        role="dialog"
        aria-modal="true"
        {...(imageOnly ? { "aria-label": a.title } : { "aria-labelledby": "tnsf-ann-title" })}
      >
        <button type="button" className="tnsf-ann__close" aria-label={total > 1 ? "Close announcements" : "Close announcement"} onClick={close}>×</button>
        <Slide key={a.id} a={a} close={close} />
        {total > 1 && (
          <div className="tnsf-ann__nav">
            <span className="tnsf-ann__count" aria-live="polite">{index + 1} / {total}</span>
            {index < total - 1 ? <button type="button" className="tnsf-ann__step" onClick={() => setIndex((i) => i + 1)} aria-label="Next announcement">Next ›</button> : <button type="button" className="tnsf-ann__step" onClick={close}>Close</button>}
          </div>
        )}
      </div>
    </div>
  );
}
