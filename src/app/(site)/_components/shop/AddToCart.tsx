"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { addToCart } from "@/app/(site)/_hooks/useCart";
import type { SiteProductDoc } from "@/types/site";
import { lowestPrice } from "@/app/(site)/_lib/formatPrice";
import { OfferPrice, Price } from "../shared/ProductCard";
import WishlistButton from "./WishlistButton";

/**
 * Add-to-cart form in WooCommerce's markup (variation swatches as button lists, quantity box, theme button) so the
 * theme and Woo Variation Swatches styles apply unchanged.
 */
export default function AddToCart({ product }: { product: SiteProductDoc }) {
  const isVariable = product.type === "variable" && product.variations.length > 0;
  const attrNames = useMemo(() => (isVariable ? Object.keys(product.variations[0].attributes) : []), [isVariable, product.variations]);
  // WooCommerce opens a variable product with its default choices already selected (and so with a price and an
  // active button); a default only counts when a variation exists for it.
  const [choice, setChoice] = useState<Record<string, string>>(() => {
    if (!isVariable) return {};
    const picked: Record<string, string> = {};
    for (const name of Object.keys(product.variations[0].attributes)) {
      const offered = new Set(product.variations.map((v) => v.attributes[name]));
      const terms = product.attributes.find((a) => a.name === name)?.options ?? [];
      const def = terms.find((t) => t.isDefault && offered.has(t.slug));
      if (def) picked[name] = def.slug;
    }
    return picked;
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const options = (name: string) => {
    const slugs = [...new Set(product.variations.map((v) => v.attributes[name]))];
    const terms = product.attributes.find((a) => a.name === name)?.options ?? [];
    return slugs.map((slug) => ({ slug, label: terms.find((t) => t.slug === slug)?.name ?? slug }));
  };
  const label = (name: string) => product.attributes.find((a) => a.name === name)?.name ?? name.replace(/^attribute_/, "").replace(/^pa_/, "").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

  const variation = isVariable ? product.variations.find((v) => attrNames.every((n) => v.attributes[n] === choice[n])) : undefined;
  const complete = !isVariable || Boolean(variation);
  const price = variation?.price ?? product.price;
  const inStock = isVariable ? (variation ? variation.inStock : true) : product.inStock;

  const onAdd = () => {
    if (!complete || !inStock) return;
    const text = variation ? attrNames.map((n) => `${label(n)}: ${options(n).find((o) => o.slug === choice[n])?.label}`).join(", ") : undefined;
    addToCart(
      { key: variation ? `${product.slug}#${variation.wpId}` : product.slug, slug: product.slug, name: product.name, image: product.images[0]?.src, price, variationId: variation?.wpId, variationLabel: text },
      qty
    );
    setAdded(true);
  };
  const pick = (name: string, slug: string) => {
    setChoice((c) => ({ ...c, [name]: c[name] === slug ? "" : slug }));
    setAdded(false);
  };

  return (
    <form
      className={`${isVariable ? "variations_form " : ""}cart`}
      onSubmit={(e) => {
        e.preventDefault();
        onAdd();
      }}
    >
      {isVariable && (
        <table className="variations" cellSpacing={0} role="presentation">
          <tbody>
            {attrNames.map((name, idx) => (
              <tr key={name}>
                <th className="label"><label>{label(name)}</label>{choice[name] && <span className="woo-selected-variation-item-name"> : {options(name).find((o) => o.slug === choice[name])?.label}</span>}</th>
                <td className="value">
                  <ul role="radiogroup" aria-label={label(name)} className="variable-items-wrapper button-variable-items-wrapper wvs-style-squared">
                    {options(name).map((o) => {
                      const on = choice[name] === o.slug;
                      return (
                        <li
                          key={o.slug}
                          role="radio"
                          aria-checked={on}
                          tabIndex={0}
                          title={o.label}
                          className={`variable-item button-variable-item button-variable-item-${o.slug}${on ? " selected" : ""}`}
                          onClick={() => pick(name, o.slug)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              pick(name, o.slug);
                            }
                          }}
                        >
                          <div className="variable-item-contents"><span className="variable-item-span variable-item-span-button">{o.label}</span></div>
                        </li>
                      );
                    })}
                  </ul>
                  {idx === attrNames.length - 1 && Object.values(choice).some(Boolean) && (
                    <a
                      className="reset_variations"
                      href="#"
                      style={{ visibility: "visible" }}
                      onClick={(e) => {
                        e.preventDefault();
                        setChoice({});
                        setAdded(false);
                      }}
                    >
                      Clear
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="single_variation_wrap">
        <div className="woocommerce-variation single_variation" role="alert" aria-relevant="additions">
          {variation && <div className="woocommerce-variation-price"><span className="price">{variation.regularPrice && variation.regularPrice > variation.price ? <OfferPrice regular={variation.regularPrice} minor={variation.price} /> : <Price minor={variation.price} />}</span></div>}
        </div>
        <div className="woocommerce-variation-add-to-cart product-row variations_button">
          <div>
            <div className="quantity">
              <label className="screen-reader-text" htmlFor="quantity">{product.name} quantity</label>
              <div className="input-group bootstrap-touchspin">
                <span className="input-group-btn input-group-prepend">
                  <button className="btn btn-default bootstrap-touchspin-down" type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                </span>
                <input type="number" id="quantity" className="product-count input-text qty text form-control" step={1} min={1} max={99} name="quantity" value={qty} title="Qty" size={4} inputMode="numeric" autoComplete="off" onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
                <span className="input-group-btn input-group-append">
                  <button className="btn btn-default bootstrap-touchspin-up" type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
                </span>
              </div>
            </div>
          </div>
          <div className="add-to-cart-btn">
            <button type="submit" className="single_add_to_cart_button button alt thm-btn thm-btn__2 no-icon" disabled={!complete || !inStock}>
              {!inStock ? "Out of stock" : "Add to cart"}
            </button>
            <span className="btn-wrap"><span /><span /></span>
          </div>
          <div className="tnsf-single-wishlist">
            <WishlistButton product={product} price={lowestPrice(product)} />
          </div>
        </div>
      </div>
      <p role="status" aria-live="polite" style={{ minHeight: "1.5em", marginTop: 12 }}>
        {added && <>Added to cart. <Link href="/cart/" className="wc-forward">View cart</Link></>}
        {!added && isVariable && !complete && <span style={{ color: "#777" }}>Choose an option for each field to add this to your cart.</span>}
      </p>
    </form>
  );
}
