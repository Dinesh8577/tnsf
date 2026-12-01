import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminProviders from "@/app/admin/_components/AdminProviders";

export const metadata: Metadata = { title: { absolute: "TNSF Admin" }, robots: { index: false, follow: false } };

/** Sign-in, forgot-password and set-password screens of the admin portal (no session needed). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>;
}
