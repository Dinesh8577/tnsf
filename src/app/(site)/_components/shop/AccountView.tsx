"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { forgetCart, syncCart } from "@/app/(site)/_hooks/useCart";
import { forgetWishlist, syncWishlist } from "@/app/(site)/_hooks/useWishlist";
import { Price } from "../shared/ProductCard";
import { call, Notice, PasswordInput } from "./accountParts";
import { type Address, AddressFields, type SavedAddress } from "./addressFields";
import { EMPTY_MEMBERSHIP, membershipBody, MembershipSteps, type MembershipValues, useMembershipOptions } from "./MembershipSteps";

type Customer = { id: string; email: string; login: string; displayName: string; firstName: string; lastName: string; phone: string; billing: Address };
type Order = { number: string; status: string; date: string; total: number; items: { name: string; quantity: number; total: number; options?: Record<string, string> }[] };
export type Tab = "dashboard" | "orders" | "downloads" | "edit-address" | "edit-account" | "membership";
type AddressType = "billing" | "shipping";

const STATUS: Record<string, string> = { pending: "Pending payment", processing: "Processing", "on-hold": "On hold", completed: "Completed", cancelled: "Cancelled", refunded: "Refunded", failed: "Failed" };
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Kolkata" });

/**
 * Login and Register side by side. Register can also make the visitor a TNSF member ("Join TNSF as a member", ticked
 * from the start on /my-account/membership/): the membership steps then appear under the account fields and the last
 * step's button registers both at once.
 */
function LoginRegister({ onDone, notice, joinByDefault }: { onDone: (c: Customer) => void; notice?: string; joinByDefault: boolean }) {
  const [busy, setBusy] = useState<"login" | "register" | null>(null);
  const [error, setError] = useState("");
  const [join, setJoin] = useState(joinByDefault);
  const [member, setMember] = useState<MembershipValues>(EMPTY_MEMBERSHIP);
  const options = useMembershipOptions();
  const registerForm = useRef<HTMLFormElement>(null);

  function registerWithMembership() {
    const form = registerForm.current;
    if (!form || !form.reportValidity()) return;
    void send("register", { ...(Object.fromEntries(new FormData(form).entries()) as Record<string, string>), membership: membershipBody(member) });
  }

  async function submit(kind: "login" | "register", e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // With "Join TNSF as a member" the register button is the membership form's last step (Enter does not skip the steps).
    if (kind === "register" && join) return;
    await send(kind, Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>);
  }

  async function send(kind: "login" | "register", v: Record<string, unknown>) {
    if (busy) return;
    setError("");
    setBusy(kind);
    try {
      const data = await call<{ customer: Customer }>(`/api/shop/account/${kind}`, "POST", v);
      if (data?.customer) onDone(data.customer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper">{error ? <Notice kind="error">{error}</Notice> : notice && <Notice kind="message">{notice}</Notice>}</div>
      <div className="u-columns col2-set" id="customer_login">
        <div className="u-column1 col-1">
          <h2 className="account__title">Login</h2>
          <form className="woocommerce-form account__input-field woocommerce-form-login login" onSubmit={(e) => submit("login", e)}>
            <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
              <label htmlFor="username">Username or email address&nbsp;<span className="required">*</span></label>
              <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" name="username" id="username" autoComplete="username" required />
            </p>
            <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
              <label htmlFor="password">Password&nbsp;<span className="required">*</span></label>
              <PasswordInput id="password" name="password" autoComplete="current-password" required />
            </p>
            <p className="form-row">
              <button type="submit" className="thm-btn thm-btn__2 woocommerce-button button woocommerce-form-login__submit" disabled={busy !== null}>
                <span className="btn-wrap"><span>{busy === "login" ? "Logging in…" : "Log in"}</span><span>{busy === "login" ? "Logging in…" : "Log in"}</span></span>
              </button>
            </p>
            <p className="woocommerce-LostPassword lost_password">
              <Link href="/my-account/lost-password/">Lost your password?</Link>
            </p>
          </form>
        </div>
        <div className="u-column2 col-2">
          <h2 className="account__title">Register</h2>
          <form ref={registerForm} className="woocommerce-form account__input-field woocommerce-form-register register" onSubmit={(e) => submit("register", e)}>
            <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
              <label htmlFor="reg_username">Username&nbsp;<span className="required">*</span></label>
              <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" name="username" id="reg_username" autoComplete="username" />
            </p>
            <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
              <label htmlFor="reg_email">Email address&nbsp;<span className="required">*</span></label>
              <input type="email" className="woocommerce-Input woocommerce-Input--text input-text" name="email" id="reg_email" autoComplete="email" required />
            </p>
            <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
              <label htmlFor="reg_password">Password&nbsp;<span className="required">*</span></label>
              <PasswordInput id="reg_password" name="password" autoComplete="new-password" minLength={8} required />
            </p>
            <p className="woocommerce-form-row form-row form-row-wide">
              <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                <input type="checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" checked={join} onChange={(e) => setJoin(e.target.checked)} />{" "}
                <span>Join TNSF as a member (enter your membership details)</span>
              </label>
            </p>
            {join ? (
              options.error ? (
                <Notice kind="error">{options.error} <a href="#" onClick={(e) => { e.preventDefault(); options.retry(); }}>Try again</a></Notice>
              ) : !options.options ? (
                <p>Loading the membership form…</p>
              ) : (
                <MembershipSteps idPrefix="reg_member" options={options.options} values={member} onChange={setMember} onSubmit={registerWithMembership} submitLabel={busy === "register" ? "Registering…" : "Register and join"} busy={busy !== null} />
              )
            ) : (
              <p className="woocommerce-form-row form-row">
                <button type="submit" className="woocommerce-Button thm-btn thm-btn__2 woocommerce-button button woocommerce-form-register__submit" disabled={busy !== null}>
                  <span className="btn-wrap"><span>{busy === "register" ? "Registering…" : "Register"}</span><span>{busy === "register" ? "Registering…" : "Register"}</span></span>
                </button>
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    call<{ orders: Order[] }>("/api/shop/account/orders", "GET").then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  }, []);
  if (error) return <Notice kind="error">{error}</Notice>;
  if (!orders) return <p>Loading your orders…</p>;
  if (orders.length === 0) {
    return (
      <div className="woocommerce-message woocommerce-message--info woocommerce-Message woocommerce-Message--info woocommerce-info">
        <Link className="woocommerce-Button button" href="/shop/">Browse products</Link> No order has been made yet.
      </div>
    );
  }
  return (
    <table className="woocommerce-orders-table woocommerce-MyAccount-orders shop_table shop_table_responsive my_account_orders account-orders-table">
      <thead>
        <tr>
          <th className="woocommerce-orders-table__header"><span className="nobr">Order</span></th>
          <th className="woocommerce-orders-table__header"><span className="nobr">Date</span></th>
          <th className="woocommerce-orders-table__header"><span className="nobr">Status</span></th>
          <th className="woocommerce-orders-table__header"><span className="nobr">Total</span></th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.number} className={`woocommerce-orders-table__row woocommerce-orders-table__row--status-${o.status} order`}>
            <td className="woocommerce-orders-table__cell" data-title="Order">#{o.number}</td>
            <td className="woocommerce-orders-table__cell" data-title="Date">{fmtDate(o.date)}</td>
            <td className="woocommerce-orders-table__cell" data-title="Status">{STATUS[o.status] ?? o.status}</td>
            <td className="woocommerce-orders-table__cell" data-title="Total">
              <Price minor={o.total} /> for {o.items.reduce((n, i) => n + i.quantity, 0)} item{o.items.reduce((n, i) => n + i.quantity, 0) === 1 ? "" : "s"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EditAccount({ customer, onSaved }: { customer: Customer; onSaved: (c: Customer) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setBusy(true);
    setError("");
    setOk("");
    try {
      const data = await call<{ customer: Customer }>("/api/shop/account/me", "PUT", v);
      onSaved(data.customer);
      setOk("Account details changed successfully.");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="woocommerce-EditAccountForm edit-account" onSubmit={submit}>
      {error && <Notice kind="error">{error}</Notice>}
      {ok && <Notice kind="message">{ok}</Notice>}
      <p className="woocommerce-form-row woocommerce-form-row--first form-row form-row-first">
        <label htmlFor="account_first_name">First name&nbsp;<span className="required">*</span></label>
        <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" name="firstName" id="account_first_name" autoComplete="given-name" defaultValue={customer.firstName} required />
      </p>
      <p className="woocommerce-form-row woocommerce-form-row--last form-row form-row-last">
        <label htmlFor="account_last_name">Last name</label>
        <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" name="lastName" id="account_last_name" autoComplete="family-name" defaultValue={customer.lastName} />
      </p>
      <div className="clear" />
      <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
        <label htmlFor="account_display_name">Display name&nbsp;<span className="required">*</span></label>
        <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" name="displayName" id="account_display_name" aria-describedby="account_display_name_description" defaultValue={customer.displayName} required maxLength={60} />
        <span id="account_display_name_description"><em>This will be how your name will be displayed in the account section and in reviews</em></span>
      </p>
      <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
        <label htmlFor="account_phone">Phone</label>
        <input type="tel" className="woocommerce-Input woocommerce-Input--text input-text" name="phone" id="account_phone" autoComplete="tel" defaultValue={customer.phone} />
      </p>
      <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
        <label htmlFor="account_email">Email address&nbsp;<span className="required">*</span></label>
        <input type="email" className="woocommerce-Input woocommerce-Input--email input-text" name="email" id="account_email" autoComplete="email" defaultValue={customer.email} required />
      </p>
      <fieldset>
        <legend>Password change</legend>
        <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
          <label htmlFor="currentPassword">Current password (needed to change your password or email)</label>
          <input type="password" className="woocommerce-Input woocommerce-Input--password input-text" name="currentPassword" id="currentPassword" autoComplete="current-password" />
        </p>
        <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
          <label htmlFor="newPassword">New password (leave blank to leave unchanged)</label>
          <input type="password" className="woocommerce-Input woocommerce-Input--password input-text" name="newPassword" id="newPassword" autoComplete="new-password" minLength={8} />
        </p>
      </fieldset>
      <p>
        <button type="submit" className="woocommerce-Button button" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </p>
    </form>
  );
}

function Downloads() {
  return (
    <div className="woocommerce-Message woocommerce-Message--info woocommerce-info">
      <Link className="woocommerce-Button button" href="/shop/">Browse products</Link> No downloads available yet.
    </div>
  );
}

/** An address as WooCommerce prints it for India: name, company, street lines, "city postcode", state. */
const addressLines = (a: Address) =>
  [[a.firstName, a.lastName].filter(Boolean).join(" "), a.company, a.address1, a.address2, [a.city, a.postcode].filter(Boolean).join(" "), a.state].filter(Boolean) as string[];

const AddressText = ({ a, empty }: { a: Address; empty: string }) => {
  const lines = addressLines(a);
  return <address>{lines.length ? lines.map((l, j) => <span key={j}>{l}{j < lines.length - 1 && <br />}</span>) : empty}</address>;
};

/** The customer's saved shipping addresses (several; one is the default), loaded from the API. */
function useSavedAddresses() {
  const [state, setState] = useState<{ loading: boolean; error: string; addresses: SavedAddress[] }>({ loading: true, error: "", addresses: [] });
  const load = useCallback(() => {
    call<{ shipping: SavedAddress[] }>("/api/shop/account/addresses", "GET")
      .then((d) => setState({ loading: false, error: "", addresses: d.shipping }))
      .catch((e: unknown) => setState({ loading: false, error: e instanceof Error ? e.message : "Could not load your addresses.", addresses: [] }));
  }, []);
  useEffect(load, [load]);
  return { ...state, reload: load, set: (addresses: SavedAddress[]) => setState({ loading: false, error: "", addresses }) };
}

/**
 * Addresses: the billing address (one) and the saved shipping addresses (several, one default), each with its actions.
 * Several shipping addresses are a deliberate difference from the live site (see README).
 */
function Addresses({ customer, notice }: { customer: Customer; notice?: string }) {
  const saved = useSavedAddresses();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "message"; text: string } | null>(notice ? { kind: "message", text: notice } : null);

  async function act(id: string, kind: "default" | "delete", a: SavedAddress) {
    if (busy) return;
    if (kind === "delete" && !window.confirm(`Delete the address “${addressLines(a).slice(0, 3).join(", ")}”? Orders already sent there keep their copy.`)) return;
    setBusy(id);
    setMessage(null);
    try {
      const d = kind === "delete"
        ? await call<{ shipping: SavedAddress[] }>(`/api/shop/account/addresses/${id}`, "DELETE")
        : await call<{ shipping: SavedAddress[] }>(`/api/shop/account/addresses/${id}`, "PUT", { ...a, isDefault: true });
      saved.set(d.shipping);
      setMessage({ kind: "message", text: kind === "delete" ? "Address deleted." : "Default shipping address changed." });
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof Error ? e.message : "Something went wrong." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <p>The following addresses will be used on the checkout page by default.</p>
      <div className="u-columns woocommerce-Addresses col2-set addresses">
        <div className="u-column1 col-1 woocommerce-Address">
          <header className="woocommerce-Address-title title">
            <h2>Billing address</h2>
            <Link href="/my-account/edit-address/billing/" className="edit">{addressLines(customer.billing ?? {}).length ? "Edit" : "Add"} Billing address</Link>
          </header>
          <AddressText a={customer.billing ?? {}} empty="You have not set up this type of address yet." />
        </div>
        <div className="u-column2 col-2 woocommerce-Address">
          <header className="woocommerce-Address-title title">
            <h2>Shipping addresses</h2>
            <Link href="/my-account/edit-address/shipping/" className="edit">Add a shipping address</Link>
          </header>
          {saved.loading ? (
            <p>Loading…</p>
          ) : saved.error ? (
            <Notice kind="error">{saved.error} <a href="#" onClick={(e) => { e.preventDefault(); saved.reload(); }}>Try again</a></Notice>
          ) : saved.addresses.length === 0 ? (
            <address>You have not set up this type of address yet.</address>
          ) : (
            <ul className="tnsf-saved-addresses" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {saved.addresses.map((a) => (
                <li key={a.id} style={{ borderTop: "1px solid #eee", padding: "12px 0" }}>
                  {a.isDefault && <strong style={{ display: "block", marginBottom: 4 }}>Default shipping address</strong>}
                  <AddressText a={a} empty="" />
                  <p style={{ margin: "8px 0 0", display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <Link href={`/my-account/edit-address/shipping/${a.id}/`} className="edit">Edit</Link>
                    {!a.isDefault && <a href="#" onClick={(e) => { e.preventDefault(); void act(a.id, "default", a); }} aria-disabled={busy === a.id}>Make default</a>}
                    <a href="#" onClick={(e) => { e.preventDefault(); void act(a.id, "delete", a); }} aria-disabled={busy === a.id}>Delete</a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

/** The address form: billing, a new shipping address, or one saved shipping address (`addressId`). */
function EditAddress({ type, addressId, customer, onSaved }: { type: AddressType; addressId?: string; customer: Customer; onSaved: () => void }) {
  const saved = useSavedAddresses();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const editing = addressId ? saved.addresses.find((a) => a.id === addressId) : undefined;

  if (type === "shipping" && addressId && saved.loading) return <p>Loading…</p>;
  if (type === "shipping" && addressId && !editing) {
    return <Notice kind="error">{saved.error || "This address was not found."} <Link href="/my-account/edit-address/">Back to addresses</Link></Notice>;
  }

  // A new address starts from the account's own name (and, for billing, its phone and e-mail), as WooCommerce does.
  const start: Address = type === "billing" ? customer.billing ?? {} : editing ?? {};
  const values: Address = { ...start, firstName: start.firstName || customer.firstName, lastName: start.lastName || customer.lastName, ...(type === "billing" ? { phone: start.phone || customer.phone, email: start.email || customer.email } : {}) };
  const title = type === "billing" ? "Billing address" : editing ? "Edit shipping address" : "New shipping address";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const v: Record<string, unknown> = Object.fromEntries(form.entries());
    if (type === "shipping") v.isDefault = form.get("isDefault") === "on";
    setBusy(true);
    setError("");
    try {
      if (type === "billing") await call("/api/shop/account/address/billing", "PUT", v);
      else if (editing) await call(`/api/shop/account/addresses/${editing.id}`, "PUT", v);
      else await call("/api/shop/account/addresses", "POST", v);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} noValidate>
      {error && <Notice kind="error">{error}</Notice>}
      <h2>{title}</h2>
      <div className="woocommerce-address-fields">
        <div className="woocommerce-address-fields__field-wrapper">
          <AddressFields prefix={type} values={values} />
          {type === "shipping" && !editing?.isDefault && (
            <p className="form-row form-row-wide">
              <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                <input type="checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" name="isDefault" defaultChecked={!editing && saved.addresses.length === 0} />{" "}
                <span>Use as my default shipping address</span>
              </label>
            </p>
          )}
        </div>
        <p>
          <button type="submit" className="button" name="save_address" disabled={busy}>{busy ? "Saving…" : "Save address"}</button>
        </p>
      </div>
    </form>
  );
}

type MyMembership = Omit<MembershipValues, "age" | "willingToJoin" | "acceptTerms"> & { id: string; uniqueId: string; age: number; isActive: boolean; paymentStatus: string; canEdit: boolean; createdAt: string };

/** The membership form, started from the saved membership or, for a new one, from the account's name and phone. */
function MembershipEditor({ customer, saved, onSaved }: { customer: Customer; saved: MyMembership | null; onSaved: (m: MyMembership, text: string) => void }) {
  const options = useMembershipOptions();
  const [values, setValues] = useState<MembershipValues>(() =>
    saved
      ? { ...EMPTY_MEMBERSHIP, ...saved, age: String(saved.age || ""), willingToJoin: true, acceptTerms: false }
      : { ...EMPTY_MEMBERSHIP, name: [customer.firstName, customer.lastName].filter(Boolean).join(" "), mobileNumber: /^\d{10}$/.test(customer.phone) ? customer.phone : "" }
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const d = await call<{ membership: MyMembership }>("/api/shop/account/membership", "PUT", membershipBody(values));
      onSaved(d.membership, saved ? "Your membership details have been updated." : "Thank you. Your membership details have been sent to TNSF.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }

  if (options.error) return <Notice kind="error">{options.error} <a href="#" onClick={(e) => { e.preventDefault(); options.retry(); }}>Try again</a></Notice>;
  if (!options.options) return <p>Loading…</p>;
  return (
    <>
      {error && <Notice kind="error">{error}</Notice>}
      <MembershipSteps idPrefix="member" options={options.options} values={values} onChange={setValues} onSubmit={save} submitLabel={busy ? "Saving…" : saved ? "Save changes" : "Send membership details"} busy={busy} />
    </>
  );
}

/**
 * My account → Membership: a new member fills in the steps; a member who has already sent them sees them filled in and
 * may correct them until TNSF activates the membership, after which they are shown read-only.
 */
function MembershipTab({ customer }: { customer: Customer }) {
  const [state, setState] = useState<{ loading: boolean; error: string; membership: MyMembership | null }>({ loading: true, error: "", membership: null });
  const [ok, setOk] = useState("");
  const load = useCallback(() => {
    setState({ loading: true, error: "", membership: null });
    call<{ membership: MyMembership | null }>("/api/shop/account/membership", "GET")
      .then((d) => setState({ loading: false, error: "", membership: d.membership }))
      .catch((e: unknown) => setState({ loading: false, error: e instanceof Error ? e.message : "Could not load your membership.", membership: null }));
  }, []);
  useEffect(load, [load]);

  if (state.loading) return <p>Loading…</p>;
  if (state.error) return <Notice kind="error">{state.error} <a href="#" onClick={(e) => { e.preventDefault(); load(); }}>Try again</a></Notice>;
  const m = state.membership;
  return (
    <>
      {ok && <Notice kind="message">{ok}</Notice>}
      <h2>தமிழ்நாடு அறிவியல் இயக்கம் உறுப்பினர் படிவம் - TNSF Membership</h2>
      {m && (
        <p>
          Membership number: <strong>{m.uniqueId || "—"}</strong> · Status: <strong>{m.isActive ? "Active" : "Waiting for TNSF to activate it"}</strong> · Payment: <strong>{m.paymentStatus}</strong>
          {m.canEdit && <><br />You can correct your details below until TNSF activates your membership.</>}
        </p>
      )}
      {m && !m.canEdit ? (
        <table className="woocommerce-table shop_table">
          <tbody>
            {([["Name", m.name], ["Mobile", m.mobileNumber], ["District", m.district], ["Village / Town / City", m.city], ["Age", String(m.age)], ["Guardian", m.guardianName], ["Work location", m.workLocation], ["Address", m.residentialAddress], ["State", m.state], ["PIN code", m.pinCode]] as const).map(([k, v]) => (
              <tr key={k}><th scope="row">{k}</th><td>{v || "—"}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <MembershipEditor key={m?.id ?? "new"} customer={customer} saved={m} onSaved={(saved, text) => { setState({ loading: false, error: "", membership: saved }); setOk(text); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
      )}
    </>
  );
}

const NAV: { tab: Tab | "wishlist"; label: string; href: string }[] = [
  { tab: "dashboard", label: "Dashboard", href: "/my-account/" },
  { tab: "orders", label: "Orders", href: "/my-account/orders/" },
  { tab: "downloads", label: "Downloads", href: "/my-account/downloads/" },
  { tab: "edit-address", label: "Addresses", href: "/my-account/edit-address/" },
  { tab: "edit-account", label: "Account details", href: "/my-account/edit-account/" },
  { tab: "membership", label: "Membership", href: "/my-account/membership/" },
  { tab: "wishlist", label: "Wishlist", href: "/wishlist/" },
];

/**
 * "My account": login / register when signed out (with `standalone`, the /membership/ page: only the membership screen
 * after sign-in); when signed in, the
 * dashboard, orders, downloads, addresses (and their edit forms) and account details. `notice` is a one-off success message (password reset on the
 * login form, "Address changed successfully." on Addresses).
 */
export default function AccountView({ tab, addressType, addressId, notice, standalone = false, next }: { tab: Tab; addressType?: AddressType; addressId?: string; notice?: string; standalone?: boolean; next?: "membership" }) {
  const router = useRouter();
  const [state, setState] = useState<{ loading: boolean; customer: Customer | null }>({ loading: true, customer: null });

  useEffect(() => {
    call<{ customer: Customer | null }>("/api/shop/account/me", "GET")
      .then((d) => setState({ loading: false, customer: d.customer }))
      .catch(() => setState({ loading: false, customer: null }));
  }, []);

  // /membership/ signed out: log in or register first, then come back (`?next=membership`).
  useEffect(() => {
    if (state.loading) return;
    if (standalone && !state.customer) router.replace("/my-account/?next=membership");
    else if (!standalone && next === "membership" && state.customer) router.replace("/membership/");
  }, [standalone, next, state.loading, state.customer, router]);

  if (state.loading || (standalone && !state.customer)) return <div className="woocommerce"><p>Loading…</p></div>;
  if (!state.customer) {
    return (
      <LoginRegister
        notice={notice}
        joinByDefault={tab === "membership" || next === "membership"}
        onDone={(c) => {
          void syncWishlist();
          void syncCart();
          if (next === "membership") { router.push("/membership/"); return; }
          setState({ loading: false, customer: c });
          router.refresh();
        }}
      />
    );
  }
  const c = state.customer;
  // /membership/: the membership screen on its own, without the My account menu.
  if (standalone) return <div className="woocommerce"><MembershipTab customer={c} /></div>;

  async function logout() {
    await call("/api/shop/account/logout", "POST", {}).catch(() => null);
    forgetWishlist();
    forgetCart();
    setState({ loading: false, customer: null });
    router.push("/my-account/");
  }

  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper" />
      <nav className="woocommerce-MyAccount-navigation" aria-label="Account pages">
        <ul>
          {NAV.map((n) => (
            <li key={n.tab} className={`woocommerce-MyAccount-navigation-link woocommerce-MyAccount-navigation-link--${n.tab}${tab === n.tab ? " is-active" : ""}`}>
              <Link href={n.href} aria-current={tab === n.tab ? "page" : undefined}>{n.label}</Link>
            </li>
          ))}
          <li className="woocommerce-MyAccount-navigation-link woocommerce-MyAccount-navigation-link--customer-logout">
            <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Log out</a>
          </li>
        </ul>
      </nav>
      <div className="woocommerce-MyAccount-content">
        {tab === "dashboard" && (
          <>
            <p>
              Hello <strong>{c.displayName}</strong> (not {c.displayName}? <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Log out</a>)
            </p>
            <p>
              From your account dashboard you can view your <Link href="/my-account/orders/">recent orders</Link>, manage your{" "}
              <Link href="/my-account/edit-address/">shipping and billing addresses</Link>, and{" "}
              <Link href="/my-account/edit-account/">edit your password and account details</Link>.
            </p>
          </>
        )}
        {tab === "orders" && <Orders />}
        {tab === "downloads" && <Downloads />}
        {tab === "edit-address" && !addressType && <Addresses customer={c} notice={notice} />}
        {tab === "edit-address" && addressType && (
          <EditAddress key={`${addressType}-${addressId ?? "new"}`} type={addressType} addressId={addressId} customer={c} onSaved={() => router.push("/my-account/edit-address/?address-changed=true")} />
        )}
        {tab === "edit-account" && <EditAccount customer={c} onSaved={(n) => setState({ loading: false, customer: n })} />}
        {tab === "membership" && <MembershipTab customer={c} />}
      </div>
    </div>
  );
}
