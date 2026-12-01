"use client";
import { useState } from "react";

/** JSON call to the shop API; throws an Error carrying the server's message. The CSRF header is added by lib/clientHttp.ts. */
export async function call<T>(url: string, method: "GET" | "POST" | "PUT" | "DELETE", body?: unknown): Promise<T> {
  const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.errorMessage || json?.error || "Something went wrong. Please try again.");
  return json?.data as T;
}

/** Password box with WooCommerce's show/hide eye button. */
export function PasswordInput(props: { id: string; name: string; autoComplete: string; minLength?: number; required?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <span className="password-input">
      <input className="woocommerce-Input woocommerce-Input--text input-text" type={shown ? "text" : "password"} {...props} />
      <button type="button" className={`show-password-input${shown ? " display-password" : ""}`} aria-label={shown ? "Hide password" : "Show password"} aria-describedby={props.id} onClick={() => setShown((v) => !v)} />
    </span>
  );
}

/** WooCommerce notice (error or success). */
export const Notice = ({ kind, children }: { kind: "error" | "message"; children: React.ReactNode }) => (
  <ul className={kind === "error" ? "woocommerce-error" : "woocommerce-message"} role={kind === "error" ? "alert" : "status"} style={kind === "message" ? { listStyle: "none" } : undefined}><li>{children}</li></ul>
);
