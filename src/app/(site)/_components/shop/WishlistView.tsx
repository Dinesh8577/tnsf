"use client";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/app/(site)/_hooks/useCart";
import { removeFromWishlist, useWishlist } from "@/app/(site)/_hooks/useWishlist";
import { Price } from "../shared/ProductCard";

/** The wishlist page body in YITH's "traditional" table markup (the live /wishlist/ page uses the YITH shortcode). */
export default function WishlistView() {
  const items = useWishlist();
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div id="yith-wcwl-form" className="woocommerce yith-wcwl-form wishlist-fragment">
      <div className="wishlist-title-container">
        <div className="wishlist-title"><h2>My wishlist</h2></div>
      </div>
      {added && (
        <div className="woocommerce-message" role="status">
          “{added}” has been added to your cart. <Link href="/cart/" className="button wc-forward">View cart</Link>
        </div>
      )}
      <table className="shop_table cart wishlist_table wishlist_view traditional responsive">
        <thead>
          <tr>
            <th className="product-remove"><span className="nobr" /></th>
            <th className="product-thumbnail" />
            <th className="product-name"><span className="nobr">Product name</span></th>
            <th className="product-price"><span className="nobr">Unit price</span></th>
            <th className="product-stock-status"><span className="nobr">Stock status</span></th>
            <th className="product-add-to-cart" />
          </tr>
        </thead>
        <tbody className="wishlist-items-wrapper">
          {items.length === 0 ? (
            <tr><td colSpan={6} className="wishlist-empty">No products added to the wishlist</td></tr>
          ) : (
            items.map((i) => {
              const href = `/product/${i.slug}/`;
              return (
                <tr key={i.slug}>
                  <td className="product-remove">
                    <div><button type="button" className="remove remove_from_wishlist" aria-label={`Remove “${i.name}” from your wishlist`} title="Remove this product" onClick={() => removeFromWishlist(i.slug)}>×</button></div>
                  </td>
                  <td className="product-thumbnail"><Link href={href}>{i.image && <img src={i.image} alt="" width={80} height={80} loading="lazy" />}</Link></td>
                  <td className="product-name"><Link href={href}>{i.name}</Link></td>
                  <td className="product-price">{i.isVariable && <span className="woocommerce-Price-from">From </span>}<Price minor={i.price} /></td>
                  <td className="product-stock-status">{i.inStock ? <span className="wishlist-in-stock">In Stock</span> : <span className="wishlist-out-of-stock">Out of stock</span>}</td>
                  <td className="product-add-to-cart">
                    {i.isVariable || !i.inStock ? (
                      <Link href={href} className="button">{i.inStock ? "Select options" : "Read more"}</Link>
                    ) : (
                      <button
                        type="button"
                        className="button add_to_cart_button"
                        onClick={() => {
                          addToCart({ key: i.slug, slug: i.slug, name: i.name, image: i.image, price: i.price });
                          setAdded(i.name);
                        }}
                      >
                        Add to cart
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
