import { networkInterfaces } from "node:os";

/**
 * Dev only: Next.js blocks its dev scripts and live-reload for any address other than localhost, so opening the site
 * through the "Network" address it prints (e.g. http://172.24.80.1:3000) leaves pages half-working and reloading.
 * Allow this computer's own IPv4 addresses (read at start-up, as Windows may change them), plus any in TRUSTED_HOSTS.
 */
const ownAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal)
  .map((a) => a.address);
// The same extra hosts the API trusts (see TRUSTED_HOSTS in src/proxy.ts), e.g. "*.devtunnels.ms" for a VS Code tunnel.
const extraDevOrigins = (process.env.TRUSTED_HOSTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: [...ownAddresses, ...extraDevOrigins],
  // A second build or dev server (tests, previews) can write to its own folder so it never touches the one `npm run dev` uses.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true, // keep WordPress-style URLs (/aboutus/, /product/slug/) so existing links and SEO carry over
  // Webhooks and API clients do not follow redirects, so /api/x must answer directly instead of 308-ing to /api/x/.
  skipTrailingSlashRedirect: true,
  typescript: { ignoreBuildErrors: false },
  // Next.js 16 uses Turbopack by default.
  turbopack: {},
  // Mail templates are read from disk at runtime; make sure a traced/standalone build ships them.
  outputFileTracingIncludes: { "/api/**": ["./src/app/api/templates/**"] },
  // Resolved at runtime from node_modules rather than bundled (native/dynamic requires).
  serverExternalPackages: ["mongoose", "sanitize-html", "nodemailer", "handlebars", "razorpay", "exceljs", "pdfkit"],
  // Baseline hardening for every response. (No Content-Security-Policy yet: it needs the embeds this site uses
  // (YouTube, Google Maps, PDF viewers) allow-listed and tested first.)
  // The API reference (Swagger UI) lives at /docs; the handler stays under /api with the rest of the API.
  async rewrites() {
    return { beforeFiles: [{ source: "/docs", destination: "/api/docs" }, { source: "/docs/", destination: "/api/docs" }] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=()" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
