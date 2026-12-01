"use client";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/app/(site)/_hooks/useCart";
import type { SiteProductDoc } from "@/types/site";

/** The basket icon in a shop-archive card (hover actions). Variable or out-of-stock products open their page instead. */
export default function ArchiveCartLink({ product }: { product: SiteProductDoc }) {
  const [added, setAdded] = useState(false);
  const href = `/product/${product.slug}/`;
  const variable = product.type === "variable" && product.variations.length > 0;
  if (variable || !product.inStock) {
    return (
      <Link href={href} rel="nofollow" title={product.inStock ? "Select options" : "Read more"} className="action-cart button product_type_variable add_to_cart_button">
        <i className="fas fa-shopping-basket" /><span className="custom-tooltip">{product.inStock ? "Select options" : "Read more"}</span>
      </Link>
    );
  }
  return (
    <a
      rel="nofollow"
      role="button"
      title="Add to cart"
      href={href}
      className={`action-cart button product_type_simple add_to_cart_button${added ? " added" : ""}`}
      onClick={(e) => {
        e.preventDefault();
        addToCart({ key: product.slug, slug: product.slug, name: product.name, image: product.images[0]?.src, price: product.price });
        setAdded(true);
      }}
    >
      <i className="fas fa-shopping-basket" /><span className="custom-tooltip">Add To Cart</span>
    </a>
  );
}
