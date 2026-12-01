import type { Metadata } from "next";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import CartView from "@/app/(site)/_components/shop/CartView";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="woocommerce-cart woocommerce-page">
      <Breadcrumb items={[{ label: "Cart" }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article className="page type-page status-publish hentry">
                <div className="entry-content">
                  <CartView />
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
