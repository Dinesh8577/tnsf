"use client";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/app/(site)/_hooks/useCart";
import type { SiteProductDoc } from "@/types/site";
import { lowestPrice, saleOf } from "@/app/(site)/_lib/formatPrice";
import { OfferPrice, Price } from "../shared/ProductCard";

export type ProductTab = { id: string; title: string; active?: boolean; products: SiteProductDoc[]; thumbs: Record<string, string> };

/**
 * The "Publications" category tabs: a row of category buttons and, under it, that category's books in the theme's
 * `product__item` card. Same markup and class names as the current site, so the theme styles apply unchanged.
 */
export default function ProductTabs({ tabs, background }: { tabs: ProductTab[]; background?: string }) {
  const [current, setCurrent] = useState(() => tabs.find((t) => t.active)?.id ?? tabs[0]?.id);
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div className="row mt-20">
      <div className="col-lg-3 mt-30">
        <div className="product-category bg_img" style={background ? { backgroundImage: `url("${background}")` } : undefined}>
          <ul className="list-unstyled" />
        </div>
      </div>
      <div className="col-lg-9 mt-30">
        <div className="product__nav-wrap ul_li_between mb-20">
          <ul className="product__nav nav nav-tabs" role="tablist">
            {tabs.map((t) => (
              <li key={t.id} className="nav-item" role="presentation">
                <button className={`nav-link${t.id === current ? " active" : ""}`} type="button" role="tab" aria-controls={`tx-tab4-${t.id}`} aria-selected={t.id === current} onClick={() => setCurrent(t.id)}>
                  {t.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="tab-content">
          {tabs.map((t) => (
            <div key={t.id} id={`tx-tab4-${t.id}`} role="tabpanel" className={`tab-pane fade${t.id === current ? " active show" : ""}`}>
              <div className="row g-0">
                {t.products.map((p) => {
                  const href = `/product/${p.slug}/`;
                  const variable = p.type === "variable" && p.variations.length > 0;
                  return (
                    <div key={p.slug} className="col-lg-3 col-md-6">
                      <div className="product__item">
                        <div className="product__img text-center pos-rel">
                          <Link href={href}>{p.images[0] && <img width={160} height={160} src={t.thumbs[p.slug] || p.images[0].src} className="attachment-groser-image-size1 size-groser-image-size1 wp-post-image" alt={p.images[0].alt || ""} loading="lazy" />}</Link>
                          <ul className="product__action ul_li">
                            <li>
                              {variable || !p.inStock ? (
                                <Link href={href} className="action-cart button"><i className="fas fa-shopping-basket" /><span className="custom-tooltip">{p.inStock ? "Select options" : "Read more"}</span></Link>
                              ) : (
                                <a
                                  rel="nofollow"
                                  role="button"
                                  title="Add to cart"
                                  href={href}
                                  className={`action-cart button add_to_cart_button${added === p.slug ? " added" : ""}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    addToCart({ key: p.slug, slug: p.slug, name: p.name, image: p.images[0]?.src, price: p.price });
                                    setAdded(p.slug);
                                  }}
                                >
                                  <i className="fas fa-shopping-basket" /><span className="custom-tooltip">Add To Cart</span>
                                </a>
                              )}
                            </li>
                          </ul>
                        </div>
                        <div className="product__content">
                          <div className="product__review ul_li" />
                          <h2 className="product__title"><Link href={href}>{p.name}</Link></h2>
                          <h4 className="product__price">{saleOf(p) ? <OfferPrice regular={saleOf(p)!.regular} minor={p.price} /> : <Price minor={lowestPrice(p)} />}</h4>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
