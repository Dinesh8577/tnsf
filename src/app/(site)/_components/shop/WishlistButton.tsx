"use client";
import { toggleWishlist, useWishlist } from "@/app/(site)/_hooks/useWishlist";
import type { SiteProductDoc } from "@/types/site";

/**
 * The card's heart: WPC Smart Wishlist's `woosw-btn`, which the theme draws as a round heart icon beside the cart
 * button. Adds the product to the wishlist, or removes it when it is already there.
 */
export default function WishlistButton({ product, price }: { product: SiteProductDoc; price: number }) {
  const saved = useWishlist().some((i) => i.slug === product.slug);
  return (
    <button
      type="button"
      className={`woosw-btn woosw-btn-${product.wpId}${saved ? " woosw-btn-added woosw-added" : ""}`}
      data-id={product.wpId}
      aria-pressed={saved}
      aria-label={saved ? `Remove “${product.name}” from your wishlist` : `Add “${product.name}” to your wishlist`}
      onClick={() =>
        toggleWishlist({ slug: product.slug, name: product.name, image: product.images[0]?.src, price, inStock: product.inStock, isVariable: product.type === "variable" && product.variations.length > 0 })
      }
    >
      {saved ? "Browse wishlist" : "Add to wishlist"}
    </button>
  );
}
