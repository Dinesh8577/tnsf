"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { call, Notice, PasswordInput } from "./accountParts";

const INVALID_KEY = "This key is invalid or has already been used. Please reset your password again if needed.";

/** WooCommerce "Lost your password?" request form, then the "email sent" confirmation. */
function RequestForm({ startError }: { startError?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(startError ?? "");
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const v = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    setError("");
    setBusy(true);
    try {
      await call("/api/shop/account/lost-password", "POST", v);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="woocommerce">
        <div className="woocommerce-notices-wrapper"><Notice kind="message">Password reset email has been sent.</Notice></div>
        <p>A password reset email has been sent to the email address on file for your account, but may take several minutes to show up in your inbox. Please wait at least 10 minutes before attempting another reset.</p>
      </div>
    );
  }
  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper">{error && <Notice kind="error">{error}</Notice>}</div>
      <form className="woocommerce-ResetPassword lost_reset_password" onSubmit={submit}>
        <p>Lost your password? Please enter your username or email address. You will receive a link to create a new password via email.</p>
        <p className="woocommerce-form-row woocommerce-form-row--first form-row form-row-first">
          <label htmlFor="user_login">Username or email&nbsp;<span className="required">*</span></label>
          <input className="woocommerce-Input woocommerce-Input--text input-text" type="text" name="user_login" id="user_login" autoComplete="username" required />
        </p>
        <div className="clear" />
        <p className="woocommerce-form-row form-row">
          <button type="submit" className="woocommerce-Button button" disabled={busy}>{busy ? "Sending…" : "Reset password"}</button>
        </p>
      </form>
    </div>
  );
}

/** WooCommerce "Enter a new password below." form, reached from the e-mailed link. */
function NewPasswordForm({ id, resetKey }: { id: string; resetKey: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const v = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    setError("");
    setBusy(true);
    try {
      await call("/api/shop/account/reset-password", "POST", { ...v, id, key: resetKey });
      router.replace("/my-account/?password-reset=true");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="woocommerce">
      <div className="woocommerce-notices-wrapper">{error && <Notice kind="error">{error}</Notice>}</div>
      <form className="woocommerce-ResetPassword lost_reset_password" onSubmit={submit}>
        <p>Enter a new password below.</p>
        <p className="woocommerce-form-row woocommerce-form-row--first form-row form-row-first">
          <label htmlFor="password_1">New password&nbsp;<span className="required">*</span></label>
          <PasswordInput id="password_1" name="password_1" autoComplete="new-password" minLength={8} required />
        </p>
        <p className="woocommerce-form-row woocommerce-form-row--last form-row form-row-last">
          <label htmlFor="password_2">Re-enter new password&nbsp;<span className="required">*</span></label>
          <PasswordInput id="password_2" name="password_2" autoComplete="new-password" minLength={8} required />
        </p>
        <div className="clear" />
        <p className="woocommerce-form-row form-row">
          <button type="submit" className="woocommerce-Button button" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </p>
      </form>
    </div>
  );
}

/**
 * /my-account/lost-password/: the request form, or, when opened from the e-mailed link (?key=…&id=…), the new-password
 * form. The page checks the link on the server; a used or expired link shows the request form with WooCommerce's error.
 */
export default function LostPassword({ link }: { link: { id: string; key: string; valid: boolean } | null }) {
  if (link?.valid) return <NewPasswordForm id={link.id} resetKey={link.key} />;
  return <RequestForm startError={link ? INVALID_KEY : undefined} />;
}
