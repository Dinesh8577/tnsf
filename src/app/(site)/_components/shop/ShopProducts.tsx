"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

const SORTS: [string, string][] = [
  ["menu_order", "Default sorting"],
  ["popularity", "Sort by popularity"],
  ["rating", "Sort by average rating"],
  ["date", "Sort by latest"],
  ["price", "Sort by price: low to high"],
  ["price-desc", "Sort by price: high to low"],
];

const Draw = ({ n, line }: { n: number; line?: boolean }) => (
  <div className={line ? "grid-draw-line" : "grid-draw"}>{Array.from({ length: n }, (_, i) => <span key={i} />)}</div>
);

/**
 * The WooCommerce archive's toolbar (result count, 4-column / 3-column / list switch, sorting) and the product list it
 * controls. Markup and class names match the current site so the theme's shop CSS applies unchanged.
 */
export default function ShopProducts({ summary, sort, children }: { summary: string; sort: string; children: ReactNode }) {
  const [view, setView] = useState<"grid-4" | "grid-3" | "list-view">("grid-3");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const onSort = (value: string) => {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    if (value === "menu_order") next.delete("orderby");
    else next.set("orderby", value);
    router.push(`${pathname}${next.size ? `?${next}` : ""}`);
  };
  const cls = view === "grid-4" ? "four-column" : view === "list-view" ? "list-view" : "three-column";
  const btn = (v: typeof view, label: string, inner: ReactNode) => (
    <a href="#!" className={`${v}${view === v ? " active" : ""}`} aria-label={label} aria-pressed={view === v} onClick={(e) => { e.preventDefault(); setView(v); }}>{inner}</a>
  );
  return (
    <>
      <div className="woocommerce-toolbar-top">
        <p className="woocommerce-result-count" role="alert" aria-relevant="all">{summary}</p>
        <div className="products-sizes">
          {btn("grid-4", "Four columns", <><Draw n={4} /><Draw n={4} /><Draw n={4} /></>)}
          {btn("grid-3", "Three columns", <><Draw n={3} /><Draw n={3} /><Draw n={3} /></>)}
          {btn("list-view", "List", <><Draw n={2} line /><Draw n={2} line /><Draw n={2} line /></>)}
        </div>
        <form className="woocommerce-ordering" method="get" onSubmit={(e) => e.preventDefault()}>
          <select name="orderby" className="orderby" aria-label="Shop order" value={sort} onChange={(e) => onSort(e.target.value)}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </form>
      </div>
      <div className="woocommerce-content-inner">
        <ul className={`products ${cls} clearfix`}>{children}</ul>
      </div>
    </>
  );
}
