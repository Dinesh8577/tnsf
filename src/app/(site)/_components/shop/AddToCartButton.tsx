"use client";
import Link from "next/link";
import { addToCart, removeProduct, useCart } from "@/app/(site)/_hooks/useCart";
import type { SiteProductDoc } from "@/types/site";

/**
 * The card's round cart icon. It is an <a>, like the live site, because the theme styles `.product_btn_grp a` (circle,
 * revealed on hover). Like the heart, it toggles: the first click adds one, the next removes the product from the cart;
 * quantities are changed on the product page or the cart page. A product in the cart (from here or its own page) is
 * marked `added`. Products with options, or out of stock, open the product page instead. Without script it opens the page.
 */
export default function AddToCartButton({ product }: { product: SiteProductDoc }) {
  const inCart = useCart().some((l) => l.slug === product.slug);
  const href = `/product/${product.slug}/`;
  const opensPage = (product.type === "variable" && product.variations.length > 0) || !product.inStock;
  const mark = inCart ? " added" : "";

  if (opensPage) {
    const label = !product.inStock ? "Read more" : inCart ? "In your cart: choose more options" : "Select options";
    return (
      <Link href={href} className={`button product_type_variable groser__ct_btn${mark}`} aria-label={`${label}: “${product.name}”`}>
        <span className="icon fa fa-shopping-cart" /> {label}
      </Link>
    );
  }
  return (
    <a
      href={href}
      role="button"
      rel="nofollow"
      aria-label={inCart ? `Remove “${product.name}” from your cart` : `Add “${product.name}” to your cart`}
      aria-pressed={inCart}
      className={`button product_type_simple add_to_cart_button groser__ct_btn${mark}`}
      onClick={(e) => {
        e.preventDefault();
        if (inCart) removeProduct(product.slug);
        else addToCart({ key: product.slug, slug: product.slug, name: product.name, image: product.images[0]?.src, price: product.price });
      }}
    >
      <span className="icon fa fa-shopping-cart" /> {inCart ? "Remove from cart" : "Add to cart"}
    </a>
  );
}
