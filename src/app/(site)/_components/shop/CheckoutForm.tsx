"use client";
import Link from "next/link";
import { FormEvent, Fragment, useEffect, useRef, useState } from "react";
import { clearCart, useCart } from "@/app/(site)/_hooks/useCart";
import { Price } from "../shared/ProductCard";
import { AddressFields, type SavedAddress } from "./addressFields";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (o: Record<string, unknown>) => { open(): void; on(ev: string, cb: (r: { error?: { description?: string } }) => void): void };

function loadRazorpay(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Razorpay did not load")));
    s.onerror = () => reject(new Error("Could not reach the payment gateway"));
    document.body.appendChild(s);
  });
}

async function post<T>(url: string, body: unknown): Promise<T> {
  // The CSRF header is added by lib/clientHttp.ts.
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.errorMessage || json?.error || json?.message || "Request failed");
  return json?.resultObject ?? json?.data;
}


/** The values of the fields inside one block (billing and shipping use the same field names, so each is read on its own). */
function valuesIn(el: HTMLElement | null): Record<string, string> {
  const out: Record<string, string> = {};
  el?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input[name], select[name]").forEach((f) => { out[f.name] = f.value; });
  return out;
}

/** The checks the server makes on an address, so the buyer sees them next to the fields first. */
function addressErrors(v: Record<string, string>): Record<string, string> {
  const found: Record<string, string> = {};
  if (!v.firstName?.trim()) found.firstName = "First name is a required field.";
  if (!v.address1?.trim()) found.address1 = "Street address is a required field.";
  if (!v.city?.trim()) found.city = "Town / City is a required field.";
  if (!v.state) found.state = "State is a required field.";
  if (!/^[0-9A-Za-z\s-]{4,12}$/.test(v.postcode ?? "")) found.postcode = "Enter a valid PIN code.";
  return found;
}

const oneLine = (a: SavedAddress) => [[a.firstName, a.lastName].filter(Boolean).join(" "), a.address1, a.address2, a.city, a.postcode, a.state].filter(Boolean).join(", ");

/**
 * Checkout in WooCommerce's markup: billing details, where to ship, order summary and Razorpay payment. A signed-in
 * customer chooses one of their saved shipping addresses (the default first), their billing address or a new one; a
 * guest ships to the billing address unless "Ship to a different address?" is ticked.
 */
export default function CheckoutForm() {
  const lines = useCart();
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shipErrors, setShipErrors] = useState<Record<string, string>>({});
  const billingRef = useRef<HTMLDivElement>(null);
  const shippingRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<SavedAddress[]>([]);
  // "billing", "new", or the id of a saved address.
  const [shipTo, setShipTo] = useState("billing");
  const [done, setDone] = useState<{ orderNumber: string; total: number } | null>(null);
  // A signed-in customer's saved details fill the form.
  const [me, setMe] = useState<{ firstName: string; lastName: string; email: string; phone: string; billing?: Record<string, string> } | null>(null);
  useEffect(() => {
    fetch("/api/shop/account/me").then((r) => r.json()).then((j) => {
      const customer = j?.data?.customer ?? null;
      setMe(customer);
      if (!customer) return;
      fetch("/api/shop/account/addresses").then((r) => r.json()).then((a) => {
        const list: SavedAddress[] = a?.data?.shipping ?? [];
        setSaved(list);
        if (list.length) setShipTo((list.find((x) => x.isDefault) ?? list[0]).id);
      }).catch(() => null);
    }).catch(() => null);
  }, []);

  if (done) {
    return (
      <div className="woocommerce">
        <div className="woocommerce-order">
          <p className="woocommerce-notice woocommerce-notice--success woocommerce-thankyou-order-received">Thank you. Your order has been received.</p>
          <ul className="woocommerce-order-overview woocommerce-thankyou-order-details order_details">
            <li className="woocommerce-order-overview__order order">Order number: <strong>{done.orderNumber}</strong></li>
            <li className="woocommerce-order-overview__total total">Total: <strong><Price minor={done.total} /></strong></li>
            <li className="woocommerce-order-overview__payment-method method">Payment method: <strong>Razorpay</strong></li>
          </ul>
          <p><Link className="button wc-backward" href="/shop/">Continue shopping</Link></p>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="woocommerce">
        <div className="woocommerce-notices-wrapper" />
        <div className="cart-empty woocommerce-info" role="status">Your cart is currently empty.</div>
        <p className="return-to-shop"><Link className="button wc-backward" href="/shop/">Return to shop</Link></p>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const v = valuesIn(billingRef.current);
    const note = (new FormData(e.currentTarget).get("note") as string | null) ?? "";
    const found = addressErrors(v);
    if (!/^[0-9+()\-\s]{7,20}$/.test(v.phone ?? "")) found.phone = "Enter a valid phone number.";
    if (!/^\S+@\S+\.\S+$/.test((v.email ?? "").trim())) found.email = "Enter a valid email address.";
    const s = shipTo === "new" ? valuesIn(shippingRef.current) : null;
    const shipFound = s ? addressErrors(s) : {};
    setErrors(found);
    setShipErrors(shipFound);
    setError("");
    if (Object.keys(found).length || Object.keys(shipFound).length) {
      setError("Please check the highlighted fields and try again.");
      return;
    }
    setBusy(true);
    try {
      const created = await post<{ orderNumber: string; razorpayOrderId: string; amount: number; currency: string; key: string }>("/api/shop/checkout", {
        items: lines.map((l) => ({ slug: l.slug, variationId: l.variationId, qty: l.qty })),
        billing: { firstName: v.firstName, lastName: v.lastName, company: v.company, address1: v.address1, address2: v.address2, city: v.city, state: v.state, postcode: v.postcode, country: "IN", phone: v.phone, email: v.email },
        ...(s ? { shipping: { ...s, country: "IN" } } : shipTo !== "billing" ? { shippingAddressId: shipTo } : {}),
        note,
      });
      const Razorpay = await loadRazorpay();
      await new Promise<void>((resolve, reject) => {
        const rz = new Razorpay({
          key: created.key,
          amount: created.amount,
          currency: created.currency,
          order_id: created.razorpayOrderId,
          name: "Tamil Nadu Science Forum",
          description: `Order ${created.orderNumber}`,
          prefill: { name: `${v.firstName} ${v.lastName ?? ""}`.trim(), email: v.email, contact: v.phone },
          theme: { color: "#003563" },
          handler: async (r: RazorpayResponse) => {
            try {
              await post("/api/shop/checkout/verify", r);
              clearCart();
              setDone({ orderNumber: created.orderNumber, total: created.amount });
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: { ondismiss: () => reject(new Error("Payment was cancelled. Your cart is still here.")) },
        });
        rz.on("payment.failed", (r) => reject(new Error(r.error?.description || "Payment failed. Please try again.")));
        rz.open();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper">
        {error && <ul className="woocommerce-error" role="alert"><li>{error}</li></ul>}
      </div>
      <form key={me?.email ?? "guest"} name="checkout" method="post" className="checkout woocommerce-checkout" noValidate onSubmit={onSubmit}>
        <div className="col2-set" id="customer_details">
          <div className="col-1">
            <div className="woocommerce-billing-fields">
              <h3>Billing details</h3>
              <div className="woocommerce-billing-fields__field-wrapper" ref={billingRef}>
                <AddressFields prefix="billing" values={{ ...me?.billing, firstName: me?.billing?.firstName || me?.firstName, lastName: me?.billing?.lastName || me?.lastName, phone: me?.billing?.phone || me?.phone, email: me?.billing?.email || me?.email }} errors={errors} />
              </div>
            </div>
          </div>
          <div className="col-2">
            <div className="woocommerce-shipping-fields">
              {saved.length ? (
                <fieldset style={{ border: 0, padding: 0, margin: "0 0 20px" }}>
                  <legend><h3 style={{ margin: 0 }}>Ship to</h3></legend>
                  {saved.map((a) => (
                    <p className="form-row form-row-wide" key={a.id}>
                      <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                        <input type="radio" name="ship_to" value={a.id} checked={shipTo === a.id} onChange={() => setShipTo(a.id)} /> {oneLine(a)}{a.isDefault ? " (default)" : ""}
                      </label>
                    </p>
                  ))}
                  <p className="form-row form-row-wide">
                    <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                      <input type="radio" name="ship_to" value="billing" checked={shipTo === "billing"} onChange={() => setShipTo("billing")} /> My billing address
                    </label>
                  </p>
                  <p className="form-row form-row-wide">
                    <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                      <input type="radio" name="ship_to" value="new" checked={shipTo === "new"} onChange={() => setShipTo("new")} /> A new address
                    </label>
                  </p>
                </fieldset>
              ) : (
                <h3 id="ship-to-different-address">
                  <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                    <input id="ship-to-different-address-checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" type="checkbox" checked={shipTo === "new"} onChange={(e) => setShipTo(e.target.checked ? "new" : "billing")} />{" "}
                    <span>Ship to a different address?</span>
                  </label>
                </h3>
              )}
              {shipTo === "new" && (
                <div className="shipping_address">
                  <div className="woocommerce-shipping-fields__field-wrapper" ref={shippingRef}>
                    <AddressFields prefix="shipping" values={{ firstName: me?.firstName, lastName: me?.lastName }} errors={shipErrors} />
                  </div>
                  {me && <p style={{ fontSize: 13 }}>It is saved to your addresses for next time.</p>}
                </div>
              )}
            </div>
            <div className="woocommerce-additional-fields">
              <h3>Additional information</h3>
              <div className="woocommerce-additional-fields__field-wrapper">
                <p className="form-row notes" id="order_comments_field">
                  <label htmlFor="order_comments">Order notes<span className="optional"> (optional)</span></label>
                  <span className="woocommerce-input-wrapper"><textarea name="note" className="input-text" id="order_comments" placeholder="Notes about your order, e.g. special notes for delivery." rows={2} cols={5} /></span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <h3 id="order_review_heading">Your order</h3>
        <div id="order_review" className="woocommerce-checkout-review-order">
          <table className="shop_table woocommerce-checkout-review-order-table">
            <thead>
              <tr><th className="product-name">Product</th><th className="product-total">Subtotal</th></tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.key} className="cart_item">
                  <td className="product-name">
                    {l.name}&nbsp;<strong className="product-quantity">× {l.qty}</strong>
                    {l.variationLabel && (
                      <dl className="variation">
                        {l.variationLabel.split(", ").map((part) => {
                          const [k, ...val] = part.split(": ");
                          return <Fragment key={part}><dt className="variation-">{k}:</dt> <dd className="variation-"><p>{val.join(": ")}</p></dd></Fragment>;
                        })}
                      </dl>
                    )}
                  </td>
                  <td className="product-total"><Price minor={l.price * l.qty} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="cart-subtotal"><th>Subtotal</th><td><Price minor={total} /></td></tr>
              <tr className="order-total"><th>Total</th><td><strong><Price minor={total} /></strong></td></tr>
            </tfoot>
          </table>
          <div id="payment" className="woocommerce-checkout-payment">
            <ul className="wc_payment_methods payment_methods methods">
              <li className="wc_payment_method payment_method_razorpay">
                <input id="payment_method_razorpay" type="radio" className="input-radio" name="payment_method" value="razorpay" defaultChecked readOnly />
                <label htmlFor="payment_method_razorpay">Pay securely by Razorpay (UPI, cards, netbanking, wallets)</label>
              </li>
            </ul>
            <div className="form-row place-order">
              <button type="submit" className="button alt" id="place_order" disabled={busy}>{busy ? "Processing…" : "Place order"}</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
