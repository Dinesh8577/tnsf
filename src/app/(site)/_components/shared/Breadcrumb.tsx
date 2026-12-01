import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Breadcrumb in the theme's own markup (Bootstrap `breadcrumb`), shown at the top of inner pages. */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <section className="breadcrumb-area">
      <div className="container">
        <div className="groser-breadcrumb breadcrumbs">
          <ul className="list-unstyled d-flex align-items-center">
            <li className="groserbcrumb-item groserbcrumb-begin"><Link href="/">Home &nbsp;</Link></li>
            {items.map((c, i) => (
              <li key={c.label} className="groserbcrumb-item groserbcrumb-begin">
                {c.href && i < items.length - 1 ? <Link href={c.href}>{c.label} &nbsp;</Link> : c.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
