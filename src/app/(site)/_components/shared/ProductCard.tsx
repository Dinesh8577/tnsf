import Link from "next/link";
import type { SiteCategoryDoc, SiteProductDoc } from "@/types/site";
import { lowestPrice, saleOf } from "@/app/(site)/_lib/formatPrice";
import AddToCartButton from "../shop/AddToCartButton";
import WishlistButton from "../shop/WishlistButton";

/** "₹110.00" split the way WooCommerce prints it: symbol and amount in their own spans. */
export function Price({ minor }: { minor: number }) {
  return (
    <span className="woocommerce-Price-amount amount">
      <span className="woocommerce-Price-currencySymbol">₹</span>
      {(minor / 100).toFixed(2)}
    </span>
  );
}

/** A sale price as WooCommerce prints it: the regular price struck through, then the offer price, each read out in words. */
export function OfferPrice({ regular, minor }: { regular: number; minor: number }) {
  return (
    <>
      <del aria-hidden="true"><Price minor={regular} /></del>{" "}
      <span className="screen-reader-text">Original price was: ₹{(regular / 100).toFixed(2)}.</span>
      <ins aria-hidden="true"><Price minor={minor} /></ins>
      <span className="screen-reader-text">Current price is: ₹{(minor / 100).toFixed(2)}.</span>
    </>
  );
}

/** One product in the theme's own card markup (`gr-product-item-1`), identical to the live site. */
export function ProductCard({ p, categories = [], imageSrc, imageSize }: { p: SiteProductDoc; categories?: SiteCategoryDoc[]; imageSrc?: string; imageSize?: [number, number] }) {
  const href = `/product/${p.slug}/`;
  const cat = categories.find((c) => p.categories.includes(c.slug));
  const isVariable = p.type === "variable" && p.variations.length > 0;
  const sale = saleOf(p);
  return (
    <div className="gr-product-item-1 has_stock_progress position-relative">
      <Link href={href} className="product__link" aria-label={p.name} />
      <span className="gr-product-shape position-absolute" />
      <div className="gr-product-img-label position-relative">
        {/* The live theme's offer badge: same markup and class, styled by its CSS (a pill in the theme colour). */}
        {sale && <span className="out-stock__badge">{sale.percent}%</span>}
        <div className="product-img">{p.images[0] && <img src={imageSrc || p.images[0].src} className={`${imageSrc ? "attachment-woocommerce_thumbnail size-woocommerce_thumbnail" : "attachment-full size-full"} wp-post-image`} alt={p.images[0].alt || ""} {...(imageSrc && imageSize ? { width: imageSize[0], height: imageSize[1] } : {})} loading="lazy" />}</div>
        <div className="product_btn_grp position-absolute d-flex justify-content-center">
          <AddToCartButton product={p} />
          <WishlistButton product={p} price={lowestPrice(p)} />
        </div>
      </div>
      <div className="gr-product-text-area headline">
        {cat && (
          <span className="product-category">
            <Link href={`/product-category/${cat.slug}/`}><i className="fas fa-star" /> </Link>
            <Link href={`/product-category/${cat.slug}/`}> {cat.name}</Link>
          </span>
        )}
        <h3><Link href={href} title={p.name}>{p.name}</Link></h3>
        <div className="gr-price-range">
          <h4 className="product__price">
            {isVariable && <span className="woocommerce-Price-from">From </span>}
            {sale ? <OfferPrice regular={sale.regular} minor={p.price} /> : <Price minor={lowestPrice(p)} />}
          </h4>
        </div>
        <div className="gr_shop_stock_progress pera-content" />
      </div>
    </div>
  );
}

/** Responsive product grid in Bootstrap columns (the theme is Bootstrap based). */
export function ProductGrid({ items, categories = [] }: { items: SiteProductDoc[]; categories?: SiteCategoryDoc[] }) {
  if (items.length === 0) return <p className="woocommerce-info">No products were found matching your selection.</p>;
  return (
    <div className="row">
      {items.map((p) => (
        <div key={p.slug} className="col-xl-3 col-lg-4 col-md-6 mt-30 d-flex justify-content-center">
          <ProductCard p={p} categories={categories} />
        </div>
      ))}
    </div>
  );
}

/** WooCommerce-style pagination (`ul.page-numbers`). */
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav className="woocommerce-pagination mt-30" aria-label="Pagination">
      <ul className="page-numbers">
        {page > 1 && <li><Link className="prev page-numbers" href={href(page - 1)}>←</Link></li>}
        {nums.map((n) => (
          <li key={n}>{n === page ? <span aria-current="page" className="page-numbers current">{n}</span> : <Link className="page-numbers" href={href(n)}>{n}</Link>}</li>
        ))}
        {page < pages && <li><Link className="next page-numbers" href={href(page + 1)}>→</Link></li>}
      </ul>
    </nav>
  );
}
