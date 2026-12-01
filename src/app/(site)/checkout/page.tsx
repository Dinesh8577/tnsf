import type { Metadata } from "next";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import CheckoutForm from "@/app/(site)/_components/shop/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="woocommerce-checkout woocommerce-page">
      <Breadcrumb items={[{ label: "Checkout" }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article className="page type-page status-publish hentry">
                <div className="entry-content">
                  <CheckoutForm />
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
