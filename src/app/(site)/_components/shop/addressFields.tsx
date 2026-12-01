/** Indian states and union territories, as WooCommerce lists them for India. */
export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];

export type Address = Partial<Record<"firstName" | "lastName" | "company" | "address1" | "address2" | "city" | "state" | "postcode" | "phone" | "email", string>>;

/** One WooCommerce form row: label with "*" or "(optional)", the input, and an inline error. */
export const Field = ({ id, label, required, error, children, wide }: { id: string; label: string; required?: boolean; error?: string; children: React.ReactNode; wide?: boolean }) => (
  <p className={`form-row ${wide ? "form-row-wide" : "form-row-first"}${error ? " woocommerce-invalid" : ""}`} id={`${id}_field`}>
    <label htmlFor={id} className={required ? "required_field" : ""}>
      {label}
      {required ? <abbr className="required" title="required"> *</abbr> : <span className="optional"> (optional)</span>}
    </label>
    <span className="woocommerce-input-wrapper">{children}</span>
    {error && <span className="woocommerce-error-text" role="alert" style={{ color: "#b81c23", fontSize: 13 }}>{error}</span>}
  </p>
);

/**
 * WooCommerce's address fields for India (country fixed). `prefix` is "billing" or "shipping" (it names the ids, as
 * WooCommerce does); the input names are the plain field names. Billing also asks for a phone number and an e-mail.
 */
export function AddressFields({ prefix, values, errors = {} }: { prefix: "billing" | "shipping"; values: Address; errors?: Record<string, string> }) {
  const id = (f: string) => `${prefix}_${f}`;
  return (
    <>
      <Field id={id("first_name")} label="First name" required error={errors.firstName}><input type="text" className="input-text" name="firstName" id={id("first_name")} autoComplete="given-name" defaultValue={values.firstName} /></Field>
      <Field id={id("last_name")} label="Last name"><input type="text" className="input-text" name="lastName" id={id("last_name")} autoComplete="family-name" defaultValue={values.lastName} /></Field>
      <Field id={id("company")} label="Company name" wide><input type="text" className="input-text" name="company" id={id("company")} autoComplete="organization" defaultValue={values.company} /></Field>
      <p className="form-row form-row-wide" id={`${id("country")}_field`}><label>Country / Region</label><span className="woocommerce-input-wrapper"><strong>India</strong></span></p>
      <Field id={id("address_1")} label="Street address" required wide error={errors.address1}><input type="text" className="input-text" name="address1" id={id("address_1")} placeholder="House number and street name" autoComplete="address-line1" defaultValue={values.address1} /></Field>
      <Field id={id("address_2")} label="Apartment, suite, unit, etc." wide><input type="text" className="input-text" name="address2" id={id("address_2")} autoComplete="address-line2" defaultValue={values.address2} /></Field>
      <Field id={id("city")} label="Town / City" required wide error={errors.city}><input type="text" className="input-text" name="city" id={id("city")} autoComplete="address-level2" defaultValue={values.city} /></Field>
      <Field id={id("state")} label="State" required wide error={errors.state}>
        <select name="state" id={id("state")} className="state_select" defaultValue={values.state || "Tamil Nadu"} autoComplete="address-level1">
          <option value="">Select an option…</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field id={id("postcode")} label="PIN Code" required wide error={errors.postcode}><input type="text" className="input-text" name="postcode" id={id("postcode")} autoComplete="postal-code" inputMode="numeric" defaultValue={values.postcode} /></Field>
      {prefix === "billing" && (
        <>
          <Field id={id("phone")} label="Phone" required wide error={errors.phone}><input type="tel" className="input-text" name="phone" id={id("phone")} autoComplete="tel" defaultValue={values.phone} /></Field>
          <Field id={id("email")} label="Email address" required wide error={errors.email}><input type="email" className="input-text" name="email" id={id("email")} autoComplete="email" defaultValue={values.email} /></Field>
        </>
      )}
    </>
  );
}

/** A saved shipping address as the API returns it (a customer may keep several; one is the default). */
export type SavedAddress = Address & { id: string; isDefault: boolean };
