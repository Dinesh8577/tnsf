"use client";
import { useState } from "react";

export type GalleryImage = { src: string; thumb: string; alt: string };

/** Single-product image gallery: the chosen picture large, the others as a column of thumbnails beside it. */
export default function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [current, setCurrent] = useState(0);
  if (images.length === 0) return <div className="woocommerce-product-gallery images"><div className="tnsf-gallery-main" /></div>;
  const main = images[current] ?? images[0];
  return (
    <div className="woocommerce-product-gallery woocommerce-product-gallery--with-images woocommerce-product-gallery--columns-1 images tnsf-gallery">
      <div className="tnsf-gallery-main woocommerce-product-gallery__wrapper">
        <div className="woocommerce-product-gallery__image">
          <a href={main.src}><img src={main.src} className="wp-post-image" alt={main.alt || name} /></a>
        </div>
      </div>
      {images.length > 1 && (
        <ol className="flex-control-nav flex-control-thumbs tnsf-gallery-thumbs">
          {images.map((img, i) => (
            <li key={img.src + i}>
              <button type="button" className={i === current ? "flex-active" : ""} aria-label={`Show image ${i + 1}`} aria-current={i === current} onClick={() => setCurrent(i)}>
                <img src={img.thumb} alt="" width={100} height={100} loading="lazy" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
