"use client";
import { FormEvent, useState } from "react";

type Status = "init" | "sending" | "sent" | "invalid" | "failed";

/** The contact form in Contact Form 7's own markup and class names, so the theme's form styles apply unchanged. */
export default function Cf7Form() {
  const [status, setStatus] = useState<Status>("init");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const found: Record<string, string> = {};
    if (!v["your-name"]?.trim()) found["your-name"] = "Please fill out this field.";
    if (!/^\S+@\S+\.\S+$/.test((v["your-email"] ?? "").trim())) found["your-email"] = "Please enter a valid email address.";
    if (!v["your-subject"]?.trim()) found["your-subject"] = "Please fill out this field.";
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus("invalid");
      setNote("One or more fields have an error. Please check and try again.");
      return;
    }
    setStatus("sending");
    try {
      // The CSRF header is added by lib/clientHttp.ts.
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v["your-name"], email: v["your-email"], subject: v["your-subject"], message: v["your-message"] || "(no message)", website: v.website || "" }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setNote("Thank you for your message. It has been sent.");
      form.reset();
    } catch {
      setStatus("failed");
      setNote("There was an error trying to send your message. Please try again later.");
    }
  }

  const tip = (n: string) => errors[n] && <span className="wpcf7-not-valid-tip" aria-hidden="true">{errors[n]}</span>;
  return (
    <div className="wpcf7" lang="en-US" dir="ltr">
      <form className={`wpcf7-form ${status === "sending" ? "submitting" : status}`} aria-label="Contact form" noValidate onSubmit={onSubmit} data-status={status}>
        <p>
          <label>
            Your name<br />
            <span className="wpcf7-form-control-wrap" data-name="your-name">
              <input size={40} maxLength={400} className="wpcf7-form-control wpcf7-text wpcf7-validates-as-required" autoComplete="name" aria-required="true" aria-invalid={Boolean(errors["your-name"])} type="text" name="your-name" />
              {tip("your-name")}
            </span>
          </label>
        </p>
        <p>
          <label>
            Your email<br />
            <span className="wpcf7-form-control-wrap" data-name="your-email">
              <input size={40} maxLength={400} className="wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email" autoComplete="email" aria-required="true" aria-invalid={Boolean(errors["your-email"])} type="email" name="your-email" />
              {tip("your-email")}
            </span>
          </label>
        </p>
        <p>
          <label>
            Subject<br />
            <span className="wpcf7-form-control-wrap" data-name="your-subject">
              <input size={40} maxLength={400} className="wpcf7-form-control wpcf7-text wpcf7-validates-as-required" aria-required="true" aria-invalid={Boolean(errors["your-subject"])} type="text" name="your-subject" />
              {tip("your-subject")}
            </span>
          </label>
        </p>
        <p>
          <label>
            Your message (optional)<br />
            <span className="wpcf7-form-control-wrap" data-name="your-message">
              <textarea cols={40} rows={10} maxLength={2000} className="wpcf7-form-control wpcf7-textarea" aria-invalid="false" name="your-message" />
            </span>
          </label>
        </p>
        <p><input className="wpcf7-form-control wpcf7-submit has-spinner" type="submit" value="Submit" disabled={status === "sending"} /></p>
        <div className="wpcf7-response-output" role="status" aria-live="polite" style={note ? { display: "block" } : undefined}>{note}</div>
      </form>
    </div>
  );
}
