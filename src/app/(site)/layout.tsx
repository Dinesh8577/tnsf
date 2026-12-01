import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import ClientHttp from "@/app/(site)/_components/ClientHttp";
import { SITE_URL } from "@/app/(site)/_lib/siteConfig";
import SiteShell from "./_components/layout/SiteShell";

// Content comes from MongoDB at request time, so no page in this group is prerendered at build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "TNSF – Tamil Nadu Science Forum", template: "%s | TNSF" },
  description: "Tamil Nadu Science Forum: magazines, books, science programmes and activities for the people.",
  icons: {
    icon: [
      { url: "/uploads/2020/08/cropped-fav-32x32.png", sizes: "32x32" },
      { url: "/uploads/2020/08/cropped-fav-192x192.png", sizes: "192x192" },
    ],
    apple: "/uploads/2020/08/cropped-fav-180x180.png",
  },
};

/**
 * Root layout of the public website. It loads the Groser theme's own stylesheet (fonts, icons, colours, header,
 * footer, WooCommerce styling), so pages look the same as the current site. The admin has its own root layout and
 * never loads this stylesheet.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/theme/site.css" />
      </head>
      <body className="wp-theme-groser theme-groser woocommerce-js woo-variation-swatches wvs-behavior-blur wvs-theme-groser wvs-show-label wvs-tooltip elementor-default">
        <ClientHttp />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
