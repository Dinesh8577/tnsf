import type { ReactNode } from "react";

/** Root layout of the admin portal. It loads none of the public theme or Tailwind styles. */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
