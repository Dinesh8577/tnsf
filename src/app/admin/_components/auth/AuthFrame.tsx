"use client";
import type { ReactNode } from "react";

/** Two-panel frame for the sign-in, forgot-password and set-password screens: the form on the left, the forum's welcome on the right. */
export default function AuthFrame({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="auth-grid">
      <style>{`
        .auth-grid{min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
        .auth-form{display:flex;align-items:center;justify-content:center;padding:32px 20px;background:#fff}
        .auth-form-inner{width:100%;max-width:380px}
        .auth-side{background:#003563;color:#fff;display:flex;align-items:center;justify-content:center;padding:48px}
        .auth-side img{max-width:200px;height:auto;margin-bottom:28px}
        .auth-side h1{font-size:28px;line-height:1.25;margin:0 0 16px;font-weight:700}
        .auth-side p{font-size:15px;line-height:1.6;opacity:.9;margin:0;max-width:440px}
        @media (max-width:860px){.auth-grid{grid-template-columns:minmax(0,1fr)}.auth-side{display:none}}
      `}</style>
      <main className="auth-form">
        <div className="auth-form-inner">
          <h1 style={{ fontSize: 26, margin: "0 0 6px", color: "#121416" }}>{title}</h1>
          {subtitle && <p style={{ margin: "0 0 22px", color: "#666" }}>{subtitle}</p>}
          {children}
        </div>
      </main>
      <aside className="auth-side" aria-hidden="true">
        <div>
          <img src="/uploads/2024/12/TNSF-logo-white-1-1.png" alt="" />
          <h1>Hello! Welcome to Tamil Nadu Science Forum</h1>
          <p>Since 1980, the Tamil Nadu Science Movement has been promoting scientific awareness, self-reliance and unity for a progressive, science-driven society. Join our voluntary movement for a better future.</p>
        </div>
      </aside>
    </div>
  );
}
