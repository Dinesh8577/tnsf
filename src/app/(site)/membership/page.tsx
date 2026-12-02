import type { Metadata } from "next";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import AccountView from "@/app/(site)/_components/shop/AccountView";

export const metadata: Metadata = { title: "TNSF Membership", robots: { index: false } };

/**
 * /membership/: the TNSF membership form on its own page. Signed out: Login, and Register with "Join TNSF as a member"
 * ticked. Signed in: the membership steps (filled in when already sent). The same screen is My account → Membership.
 */
export default function MembershipPage() {
  return (
    <div className="woocommerce-account woocommerce-page">
      <Breadcrumb items={[{ label: "TNSF Membership" }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article className="page type-page status-publish hentry">
                <div className="entry-content">
                  <AccountView tab="membership" standalone />
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
