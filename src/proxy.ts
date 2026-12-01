import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CSRF_COOKIE } from "@/lib/authConfig";
import { checkCsrf, isHttpsRequest, randomToken, SAFE_METHODS } from "@/lib/csrf";

// Server-to-server webhooks carry no cookie and are authenticated by their own signature (Razorpay HMAC, order payload),
// so the browser-oriented CSRF check cannot apply to them.
const CSRF_EXEMPT = /^\/api\/payments\/webhooks-razorpay\/?$/;
// Extra addresses the site is deliberately opened through (a VS Code dev tunnel, a second domain), e.g.
// TRUSTED_HOSTS=*.devtunnels.ms,www.tnsf.co.in. Requests from them must still carry the matching CSRF token.
// Read on every request (not once at start-up) so a changed .env applies as soon as the dev server reloads it.
const trustedHosts = () => (process.env.TRUSTED_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean);

/**
 * Runs before every page and API request.
 *  - Hands every browser a CSRF token cookie (double-submit; see lib/csrf.ts).
 *  - Rejects any state-changing /api request that is not same-origin or lacks the matching CSRF header.
 * Authentication and role checks stay in the route handlers (api/middleware/auth.ts), where the database is.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const existing = request.cookies.get(CSRF_COOKIE)?.value;

  if (isApi && !SAFE_METHODS.has(request.method) && !CSRF_EXEMPT.test(pathname)) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
    // A proxy in front of the site may rewrite the browser's Origin to the address it forwards to (the VS Code dev tunnel
    // sends Origin http://localhost:3000 with X-Forwarded-Host <tunnel>). Either address is this site, so both count.
    const ownHosts = [request.headers.get("host"), request.nextUrl.host].filter((h): h is string => Boolean(h) && h !== host);
    const verdict = checkCsrf({ method: request.method, headers: request.headers, host, cookieToken: existing, trustedHosts: [...ownHosts, ...trustedHosts()] });
    if (!verdict.ok) {
      const res = NextResponse.json(
        { success: false, error: "Request blocked: failed the cross-site request check. Reload the page and try again." },
        { status: 403 }
      );
      if (!existing) setCsrfCookie(request, res);
      // Which check failed ("origin" or "token"), to diagnose set-ups such as tunnels; it reveals no secret.
      res.headers.set("x-csrf-reject", verdict.reason);
      return res;
    }
  }

  const res = NextResponse.next();
  if (!existing) setCsrfCookie(request, res);
  // Responses that start / end / describe a session must never be stored by a cache.
  if (/^\/api\/account\//.test(pathname)) res.headers.set("Cache-Control", "no-store");
  return res;
}

function setCsrfCookie(request: NextRequest, res: NextResponse) {
  res.cookies.set(CSRF_COOKIE, randomToken(), {
    httpOnly: false, // the page must read it to echo it back in the X-CSRF-Token header
    secure: isHttpsRequest(request.headers, request.url), // see isHttpsRequest: Secure cookies are dropped on plain http
    sameSite: "strict",
    path: "/",
  });
}

export const config = {
  // Everything except Next's own static assets and the favicon / image files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|txt|xml)$).*)"],
};
