import type { Metadata } from "next";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import WishlistView from "@/app/(site)/_components/shop/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

/**
 * /wishlist/: the products saved with the hearts on product cards, in YITH's table (the live page is the YITH shortcode).
 * This route takes the place of the imported page, which only holds the shortcode text.
 */
export default function WishlistPage() {
  return (
    <div className="woocommerce-page">
      <Breadcrumb items={[{ label: "Wishlist" }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article className="page type-page status-publish hentry">
                <div className="entry-content">
                  <WishlistView />
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
