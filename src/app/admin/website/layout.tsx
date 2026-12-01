import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminShell from "@/app/admin/_components/website/AdminShell";

export const metadata: Metadata = { title: { absolute: "Website editor – TNSF" }, robots: { index: false, follow: false } };

/** The website editor: native admin pages (not part of the legacy admin app mounted at /admin). */
export default function WebsiteAdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{"@media (max-width:900px){.cms-editor-grid{grid-template-columns:minmax(0,1fr)!important}}"}</style>
      <AdminShell>{children}</AdminShell>
    </>
  );
}
