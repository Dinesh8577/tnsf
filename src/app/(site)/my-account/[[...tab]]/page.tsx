import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerService } from "@/app/api/services/customerService";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import AccountView, { type Tab } from "@/app/(site)/_components/shop/AccountView";
import LostPassword from "@/app/(site)/_components/shop/LostPassword";

// "same-origin": a reset link's key is in the address, and must not leak to other sites through the Referer header.
export const metadata: Metadata = { title: "My account", robots: { index: false }, referrer: "same-origin" };

const TABS = ["orders", "downloads", "edit-address", "edit-account", "membership", "lost-password"] as const;
const ADDRESS_TYPES = ["billing", "shipping"] as const;

type Props = { params: Promise<{ tab?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * WooCommerce's account endpoints: /my-account/<tab>/, plus /my-account/edit-address/<billing|shipping>/ (shipping: a new
 * address) and /my-account/edit-address/shipping/<id>/ (one of the customer's saved shipping addresses).
 */
function parse(tab: string[] | undefined) {
  if (!tab) return { current: "dashboard" as const };
  const [first, second, third] = tab;
  const current = TABS.find((t) => t === first);
  if (!current || tab.length > 3) return null;
  if (tab.length === 1) return { current };
  const addressType = ADDRESS_TYPES.find((t) => t === second);
  if (current !== "edit-address" || !addressType) return null;
  if (tab.length === 2) return { current, addressType };
  return addressType === "shipping" && /^[a-f0-9]{24}$/.test(third) ? { current, addressType, addressId: third } : null;
}

export default async function MyAccountPage({ params, searchParams }: Props) {
  const route = parse((await params).tab);
  if (!route) notFound();
  const query = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

  let content: React.ReactNode;
  if (route.current === "lost-password") {
    const id = one(query.id), key = one(query.key);
    const link = id || key ? { id, key, valid: await CustomerService.isResetKeyValid(id, key) } : null;
    content = <LostPassword link={link} />;
  } else {
    // WooCommerce's one-off notices after a redirect.
    const notice =
      route.current === "dashboard" && query["password-reset"] === "true" ? "Your password has been reset successfully."
      : route.current === "edit-address" && !("addressType" in route) && query["address-changed"] === "true" ? "Address changed successfully."
      : undefined;
    // Only a known page is accepted as where to go after signing in (never an outside address).
    const next = one(query.next) === "membership" ? "membership" : undefined;
    content = <AccountView next={next} tab={route.current as Tab} addressType={"addressType" in route ? route.addressType : undefined} addressId={"addressId" in route ? route.addressId : undefined} notice={notice} />;
  }

  return (
    <div className="woocommerce-account woocommerce-page">
      <Breadcrumb items={[{ label: "My account" }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article className="page type-page status-publish hentry">
                <div className="entry-content">{content}</div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
