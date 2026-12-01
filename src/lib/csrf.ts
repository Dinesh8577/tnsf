/**
 * CSRF primitives. Pure (no Next / Node-only imports) so the proxy, the API helpers and the tests share them.
 *
 * Two independent checks guard every state-changing /api request from a browser (app requests, see isAppRequest,
 * carry no cookies and are authenticated by their bearer token instead):
 *  1. Origin: the request must come from this site (Origin, else Sec-Fetch-Site / Referer).
 *  2. Double submit: the X-CSRF-Token header must equal the CSRF cookie. A cross-site page can neither read
 *     that cookie nor set the header, so a forged request fails even if the first check were bypassed.
 */

/**
 * The mobile app names itself with this header and value on every request. Defined here because this file stays free of
 * imports (the unit tests load it directly).
 */
const APP_CLIENT_HEADER = "x-tnsf-client";
const APP_CLIENT_VALUE = "mobile";

export const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** 256 bits of randomness, URL-safe. */
export function randomToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Comparison that does not exit early on the first differing character. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

type HeaderGetter = { get(name: string): string | null };

/**
 * True when `host` ("example.com", "x.devtunnels.ms:443") is one of `patterns`: exact names, or "*.example.com" for any
 * sub-domain (not the bare domain).
 */
export function hostMatches(host: string, patterns: string[]): boolean {
  const h = host.toLowerCase();
  const name = h.split(":")[0];
  return patterns.some((p) => {
    const q = p.trim().toLowerCase();
    if (!q) return false;
    if (q.startsWith("*.")) return name.endsWith(q.slice(1)) && name.length > q.length - 1;
    return h === q || name === q;
  });
}

/**
 * True when the request demonstrably comes from `host` (e.g. "example.com" or "localhost:3000"), or from one of the
 * extra hosts the site is deliberately opened through (`trusted`, e.g. a VS Code dev tunnel, see TRUSTED_HOSTS).
 */
export function isSameOrigin(headers: HeaderGetter, host: string, trusted: string[] = []): boolean {
  const origin = headers.get("origin");
  if (origin) {
    try {
      const from = new URL(origin).host;
      return from === host || hostMatches(from, trusted);
    } catch {
      return false;
    }
  }
  // Some same-origin requests omit Origin; fetch metadata then tells us where they came from.
  const site = headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const referer = headers.get("referer");
  if (referer) {
    try {
      const from = new URL(referer).host;
      return from === host || hostMatches(from, trusted);
    } catch {
      return false;
    }
  }
  return false;
}

/** The bearer token of a request, or null. */
export function bearerToken(headers: HeaderGetter): string | null {
  const m = /^Bearer\s+(\S+)$/i.exec(headers.get("authorization") ?? "");
  return m ? m[1] : null;
}

/**
 * True for a request from the mobile app (or another non-browser client): it says so in X-TNSF-Client, or it sends a
 * bearer token. A web page on another site cannot send either header here without a CORS preflight, which this API
 * never grants, so a forged cross-site request can never look like this. App requests are authenticated by their
 * bearer token only, never by cookies, so there is no ambient credential for a forgery to ride on.
 */
export function isAppRequest(headers: HeaderGetter): boolean {
  return (headers.get(APP_CLIENT_HEADER) ?? "").toLowerCase() === APP_CLIENT_VALUE || bearerToken(headers) !== null;
}

/**
 * True when the browser reached the site over HTTPS (directly, or through the hosting proxy's X-Forwarded-Proto).
 * Cookies are marked Secure only then: browsers drop Secure cookies on plain http (except on localhost), which would
 * break sign-in and the CSRF token when the site is opened at a network address such as http://192.168.1.5:3000.
 */
export function isHttpsRequest(headers: HeaderGetter, url: string): boolean {
  const forwarded = (headers.get("x-forwarded-proto") ?? "").split(",")[0].trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  return url.startsWith("https:");
}

export type CsrfVerdict = { ok: true } | { ok: false; reason: "origin" | "token" };

export function checkCsrf(opts: { method: string; headers: HeaderGetter; host: string; cookieToken?: string; trustedHosts?: string[] }): CsrfVerdict {
  if (SAFE_METHODS.has(opts.method.toUpperCase())) return { ok: true };
  if (isAppRequest(opts.headers)) return { ok: true };
  if (!isSameOrigin(opts.headers, opts.host, opts.trustedHosts)) return { ok: false, reason: "origin" };
  const sent = opts.headers.get("x-csrf-token") ?? "";
  if (!opts.cookieToken || !sent || !safeEqual(sent, opts.cookieToken)) return { ok: false, reason: "token" };
  return { ok: true };
}
