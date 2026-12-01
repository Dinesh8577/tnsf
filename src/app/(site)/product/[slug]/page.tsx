import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteService } from "@/app/api/services/siteService";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import { OfferPrice, Price } from "@/app/(site)/_components/shared/ProductCard";
import { thumb } from "@/app/(site)/_lib/thumb";
import ProductGallery from "@/app/(site)/_components/shop/ProductGallery";
import AddToCart from "@/app/(site)/_components/shop/AddToCart";
import { Card } from "@/app/(site)/_components/shop/ShopArchive";
import ProductTabsInfo from "@/app/(site)/_components/shop/ProductTabsInfo";
import { ReviewService } from "@/app/api/services/reviewService";
import { lowestPrice, saleOf } from "@/app/(site)/_lib/formatPrice";

type Props = { params: Promise<{ slug: string }> };
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await SiteService.getProduct(decode((await params).slug));
  return { title: p?.name ?? "Product", openGraph: p?.images[0] ? { images: [p.images[0].src] } : undefined };
}

export default async function ProductPage({ params }: Props) {
  const product = await SiteService.getProduct(decode((await params).slug));
  if (!product) notFound();
  const [allCats, related, reviews] = await Promise.all([SiteService.getCategories(), SiteService.productsInCategories(product.categories, 7), ReviewService.forProduct(product.wpId)]);
  const cats = allCats.filter((c) => product.categories.includes(c.slug));
  const others = related.filter((r) => r.slug !== product.slug).slice(0, 3);
  const variable = product.type === "variable" && product.variations.length > 0;
  const prices = variable ? product.variations.map((v) => v.price) : [];
  const lo = variable ? Math.min(...prices) : lowestPrice(product);
  const hi = variable ? Math.max(...prices) : lo;
  const sale = saleOf(product);
  const cls = ["product", "type-product", `post-${product.wpId}`, "status-publish", product.inStock ? "instock" : "outofstock", ...(sale ? ["sale"] : []), ...product.categories.map((c) => `product_cat-${c}`), `product-type-${product.type}`].join(" ");

  return (
    <div className="woocommerce woocommerce-page single-product">
      <Breadcrumb items={[{ label: product.name }]} />
      <section className="shop-single-section pb-70">
        <div className="container">
          <div className="woocommerce-notices-wrapper" />
          <div id={`product-${product.wpId}`} className={cls}>
            <div className="row">
              <div className="col-md-6">
                <div className="product-single-wrap mb-30">
                  <ProductGallery name={product.name} images={product.images.map((img) => ({ src: img.src, thumb: thumb(img.src, "100x100") ?? img.src, alt: img.alt ?? "" }))} />
                </div>
              </div>
              <div className="col-md-6 product-details-col">
                <div className="product-details">
                  <h2 className="product_title entry-title">{product.name}</h2>
                  <div className="rating" />
                  <div className="price">
                    {sale ? <OfferPrice regular={sale.regular} minor={product.price} /> : <><Price minor={lo} />{hi > lo && <> <span aria-hidden="true">–</span> <Price minor={hi} /></>}</>}
                  </div>
                  {product.shortDescriptionHtml && <div className="woocommerce-product-details__short-description" dangerouslySetInnerHTML={{ __html: product.shortDescriptionHtml }} />}
                  <div className="thb-product-meta-before mt-20">
                    <div className="product_meta">
                      {product.sku && (
                        <span className="sku_wrapper">
                          SKU: <span className="sku">{product.sku}</span>
                        </span>
                      )}
                      {cats.length > 0 && (
                        <span className="posted_in">
                          Categories:{" "}
                          {cats.map((c, i) => (
                            <span key={c.slug}>
                              {i > 0 && ", "}
                              <Link href={`/product-category/${c.slug}/`} rel="tag">{c.name}</Link>
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="product-option">
                    <AddToCart product={product} />
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col col-xs-12">
                <div className="single-product-info">
                  <ProductTabsInfo html={product.descriptionHtml} productSlug={product.slug} productName={product.name} reviews={reviews} />
                </div>
              </div>
            </div>
            {others.length > 0 && (
              <div className="row">
                <div className="col col-xs-12">
                  <section className="related products shop-area">
                    <div className="realted-porduct">
                      <h3>Related products</h3>
                      <ul className="products three-column clearfix">
                        {others.map((p) => <Card key={p.slug} p={p} />)}
                      </ul>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
