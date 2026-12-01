"use client";
import Link from "next/link";
import { Fragment } from "react";
import { clearCart, setQty, useCart } from "@/app/(site)/_hooks/useCart";
import { Price } from "../shared/ProductCard";

/** The cart in WooCommerce's own markup (cart table, totals box, checkout button) so the theme's cart styles apply. */
export default function CartView() {
  const lines = useCart();
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);

  if (lines.length === 0) {
    return (
      <div className="woocommerce">
        <div className="woocommerce-notices-wrapper" />
        <div className="wc-empty-cart-message">
          <div className="cart-empty woocommerce-info" role="status">Your cart is currently empty.</div>
        </div>
        <p className="return-to-shop"><Link className="button wc-backward" href="/shop/">Return to shop</Link></p>
      </div>
    );
  }

  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper" />
      <form className="woocommerce-cart-form" onSubmit={(e) => e.preventDefault()}>
        <table className="shop_table shop_table_responsive cart woocommerce-cart-form__contents" cellSpacing={0}>
          <thead>
            <tr>
              <th className="product-remove"><span className="screen-reader-text">Remove item</span></th>
              <th className="product-thumbnail"><span className="screen-reader-text">Thumbnail image</span></th>
              <th className="product-name">Product</th>
              <th className="product-price">Price</th>
              <th className="product-quantity">Quantity</th>
              <th className="product-subtotal">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.key} className="woocommerce-cart-form__cart-item cart_item">
                <td className="product-remove">
                  <a href="#" className="remove" aria-label={`Remove ${l.name} from cart`} onClick={(e) => { e.preventDefault(); setQty(l.key, 0); }}>×</a>
                </td>
                <td className="product-thumbnail">
                  <Link href={`/product/${l.slug}/`}>{l.image ? <img width={300} height={300} src={l.image} className="attachment-woocommerce_thumbnail size-woocommerce_thumbnail" alt={l.name} loading="lazy" /> : null}</Link>
                </td>
                <td className="product-name" data-title="Product">
                  <Link href={`/product/${l.slug}/`}>{l.name}</Link>
                  {l.variationLabel && (
                    <dl className="variation">
                      {l.variationLabel.split(", ").map((part) => {
                        const [k, ...v] = part.split(": ");
                        return (
                          <Fragment key={part}>
                            <dt className="variation-">{k}:</dt>
                            <dd className="variation-"><p>{v.join(": ")}</p></dd>
                          </Fragment>
                        );
                      })}
                    </dl>
                  )}
                </td>
                <td className="product-price" data-title="Price"><Price minor={l.price} /></td>
                <td className="product-quantity" data-title="Quantity">
                  <div className="quantity">
                    <label className="screen-reader-text" htmlFor={`q-${l.key}`}>{l.name} quantity</label>
                    <input id={`q-${l.key}`} type="number" className="input-text qty text" min={0} max={99} step={1} value={l.qty} inputMode="numeric" onChange={(e) => setQty(l.key, Number(e.target.value) || 0)} />
                  </div>
                </td>
                <td className="product-subtotal" data-title="Subtotal"><Price minor={l.price * l.qty} /></td>
              </tr>
            ))}
            <tr>
              <td colSpan={6} className="actions">
                <button type="button" className="button" onClick={clearCart}>Clear cart</button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <div className="cart-collaterals">
        <div className="cart_totals">
          <h2>Cart totals</h2>
          <table cellSpacing={0} className="shop_table shop_table_responsive">
            <tbody>
              <tr className="cart-subtotal">
                <th>Subtotal</th>
                <td data-title="Subtotal"><Price minor={subtotal} /></td>
              </tr>
              <tr className="order-total">
                <th>Total</th>
                <td data-title="Total"><strong><Price minor={subtotal} /></strong></td>
              </tr>
            </tbody>
          </table>
          <div className="wc-proceed-to-checkout">
            <Link href="/checkout/" className="checkout-button button alt wc-forward">Proceed to checkout</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
