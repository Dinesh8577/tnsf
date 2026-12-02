"use client";
import { useEffect, useRef, useState } from "react";
import { STATES } from "./addressFields";
import { call } from "./accountParts";

type Choice = { value: string; label: string };
type MembershipOptions = { districts: string[]; occupations: Choice[]; interests: Choice[]; participations: Choice[] };

/** The membership form's values as typed (age is text until sent). */
export type MembershipValues = {
  mobileNumber: string; name: string; district: string; city: string; age: string; guardianName: string; occupation: string;
  workLocation: string; residentialAddress: string; state: string; pinCode: string; interestedArea: string; participation: string;
  willingToJoin: boolean; acceptTerms: boolean;
};

export const EMPTY_MEMBERSHIP: MembershipValues = {
  mobileNumber: "", name: "", district: "", city: "", age: "", guardianName: "", occupation: "", workLocation: "",
  residentialAddress: "", state: "Tamil Nadu", pinCode: "", interestedArea: "", participation: "", willingToJoin: false, acceptTerms: false,
};

/** What the API takes: the values with the age as a number. */
export const membershipBody = (v: MembershipValues) => ({ ...v, age: Number(v.age) });

/** The form's districts and choices, loaded once from the API. */
export function useMembershipOptions() {
  const [state, setState] = useState<{ options: MembershipOptions | null; error: string }>({ options: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    call<MembershipOptions>("/api/shop/membership/options", "GET")
      .then((options) => setState({ options, error: "" }))
      .catch((e: unknown) => setState({ options: null, error: e instanceof Error ? e.message : "Could not load the membership form." }));
  }, [attempt]);
  return { ...state, retry: () => { setState({ options: null, error: "" }); setAttempt((n) => n + 1); } };
}

const STEP_COUNT = 6;

/** One labelled row in WooCommerce's markup; the label carries both languages as the old form did. */
const Row = ({ id, label, required, children }: { id?: string; label: string; required?: boolean; children: React.ReactNode }) => (
  <div className="form-row form-row-wide" style={{ marginBottom: 16 }}>
    {id ? <label htmlFor={id}>{label}{required ? <abbr className="required" title="required"> *</abbr> : <span className="optional"> (optional)</span>}</label>
      : <span style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>{label}{required ? <abbr className="required" title="required"> *</abbr> : <span className="optional"> (optional)</span>}</span>}
    {children}
  </div>
);

function Radios({ name, choices, value, required, onChange }: { name: string; choices: Choice[]; value: string; required?: boolean; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {choices.map((c) => (
        <label key={c.value} style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 400 }}>
          <input type="radio" name={name} value={c.value} checked={value === c.value} required={required} onChange={() => onChange(c.value)} />
          <span>{c.label}</span>
        </label>
      ))}
    </div>
  );
}

/**
 * The TNSF membership form in six steps, as on the old portal: Next checks the step's fields before moving on, and the
 * last step asks the member to confirm they want to join and to accept the terms, then shows `submitLabel`. Used on its
 * own (My account → Membership) and inside the register form ("Join TNSF as a member").
 */
export function MembershipSteps({ idPrefix, options, values, onChange, onSubmit, submitLabel, busy }: {
  idPrefix: string;
  options: MembershipOptions;
  values: MembershipValues;
  onChange: (v: MembershipValues) => void;
  onSubmit: () => void;
  submitLabel: string;
  busy: boolean;
}) {
  const [step, setStep] = useState(0);
  const stepsRef = useRef<HTMLDivElement>(null);
  const id = (f: string) => `${idPrefix}_${f}`;
  const set = <K extends keyof MembershipValues>(k: K) => (v: MembershipValues[K]) => onChange({ ...values, [k]: v });
  const text = (k: Exclude<keyof MembershipValues, "willingToJoin" | "acceptTerms">) => ({ id: id(k), value: values[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k)(e.target.value) });

  /** Shows the browser's message on the first invalid field of a step; true when the step is fine. */
  const checkStep = (n: number) => {
    const fields = stepsRef.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[data-step="${n}"] input, [data-step="${n}"] select, [data-step="${n}"] textarea`) ?? [];
    for (const f of fields) if (!f.checkValidity()) { setStep(n); requestAnimationFrame(() => f.reportValidity()); return false; }
    return true;
  };
  const next = () => { if (checkStep(step)) setStep(step + 1); };
  const submit = () => {
    for (let n = 0; n < STEP_COUNT; n++) if (!checkStep(n)) return;
    onSubmit();
  };

  const nameRule = { pattern: "[^0-9]+", title: "Letters only, no numbers." };
  return (
    <div className="tnsf-membership-steps">
      <p style={{ textAlign: "center", fontSize: 16 }} aria-live="polite">Step <b>{step + 1}</b> of <b>{STEP_COUNT}</b></p>
      <div ref={stepsRef}>
        <div data-step={0} hidden={step !== 0}>
          <Row id={id("mobileNumber")} label="அலைபேசி (WhatsApp எண்) - Mobile No" required>
            <input type="tel" className="input-text" inputMode="numeric" required pattern="\d{10}|044 \d{8}" title="10 digits, or a landline as 044 XXXXXXXX." autoComplete="tel" {...text("mobileNumber")} />
          </Row>
          <Row id={id("name")} label="பெயர் (பெயரைத் தொடர்ந்து இன்சியல்) - Name (followed by initial)" required>
            <input type="text" className="input-text" required maxLength={120} autoComplete="name" {...nameRule} {...text("name")} />
          </Row>
          <Row id={id("district")} label="மாவட்டம் - District" required>
            <select required {...text("district")}>
              <option value="">Choose your district…</option>
              {options.districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Row>
        </div>
        <div data-step={1} hidden={step !== 1}>
          <Row id={id("city")} label="உங்கள் ஊர் / நகரம் / பெரு நகரம் - Village / Town / City" required>
            <input type="text" className="input-text" required maxLength={120} {...nameRule} {...text("city")} />
          </Row>
          <Row id={id("age")} label="வயது - Age" required>
            <input type="number" className="input-text" required min={1} max={100} step={1} inputMode="numeric" {...text("age")} />
          </Row>
          <Row id={id("guardianName")} label="தந்தை / தாய் / பாதுகாவலர் பெயர் - Father / Mother / Guardian name">
            <input type="text" className="input-text" maxLength={120} {...nameRule} {...text("guardianName")} />
          </Row>
        </div>
        <div data-step={2} hidden={step !== 2}>
          <Row label="தங்கள் பணி / வேலை / தொழில் - Occupation" required>
            <Radios name={id("occupation")} choices={options.occupations} value={values.occupation} required onChange={set("occupation")} />
          </Row>
        </div>
        <div data-step={3} hidden={step !== 3}>
          <Row id={id("workLocation")} label="பணி செய்யுமிடம் / மாணவர் எனில் கல்லூரி, பள்ளி - Work location / college or school" required>
            <input type="text" className="input-text" required maxLength={200} {...text("workLocation")} />
          </Row>
          <Row id={id("residentialAddress")} label="வீட்டு முகவரி - Residential address" required>
            <textarea className="input-text" required maxLength={500} rows={3} autoComplete="street-address" {...text("residentialAddress")} />
          </Row>
          <Row id={id("state")} label="மாநிலம் - State" required>
            <select required {...text("state")}>
              <option value="">Choose your state…</option>
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Row>
          <Row id={id("pinCode")} label="தபால் குறியீட்டு எண் - PIN code" required>
            <input type="text" className="input-text" required pattern="\d{6}" title="6 digits." inputMode="numeric" maxLength={6} autoComplete="postal-code" {...text("pinCode")} />
          </Row>
        </div>
        <div data-step={4} hidden={step !== 4}>
          <Row label="தங்களுக்கு ஆர்வம் உள்ள துறை - Area of interest">
            <Radios name={id("interestedArea")} choices={options.interests} value={values.interestedArea} onChange={set("interestedArea")} />
          </Row>
        </div>
        <div data-step={5} hidden={step !== 5}>
          <Row label="தமிழ்நாடு அறிவியல் இயக்க நிகழ்வுகளில் பங்கேற்றுள்ளீர்களா? - Have you taken part in TNSF events?">
            <Radios name={id("participation")} choices={options.participations} value={values.participation} onChange={set("participation")} />
          </Row>
          <p className="form-row form-row-wide">
            <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox" style={{ fontWeight: 400 }}>
              <input type="checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" required checked={values.willingToJoin} onChange={(e) => set("willingToJoin")(e.target.checked)} />{" "}
              <span>நான் தமிழ்நாடு அறிவியல் இயக்கத்தில் உறுப்பினராக இணைய விரும்புகிறேன் - I am willing to join as a TNSF member <abbr className="required" title="required">*</abbr></span>
            </label>
          </p>
          <p className="form-row form-row-wide">
            <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox" style={{ fontWeight: 400 }}>
              <input type="checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" required checked={values.acceptTerms} onChange={(e) => set("acceptTerms")(e.target.checked)} />{" "}
              <span>I have read and accept the TNSF membership terms and conditions <abbr className="required" title="required">*</abbr></span>
            </label>
          </p>
        </div>
      </div>
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "space-between" }}>
        {step > 0 ? <button type="button" className="button" onClick={() => setStep(step - 1)} disabled={busy}>Previous</button> : <span />}
        {step < STEP_COUNT - 1 ? (
          <button type="button" className="button" onClick={next}>Next</button>
        ) : (
          <button type="button" className="thm-btn thm-btn__2 woocommerce-button button" onClick={submit} disabled={busy}>
            <span className="btn-wrap"><span>{submitLabel}</span><span>{submitLabel}</span></span>
          </button>
        )}
      </p>
    </div>
  );
}
