import type { NextRequest, NextResponse } from "next/server";
import { CUSTOMER_COOKIE, SESSION_COOKIE } from "@/lib/authConfig";
import { isHttpsRequest } from "@/lib/csrf";

/** HttpOnly (scripts can never read them), SameSite=Strict, and Secure whenever the request came over HTTPS. */
const options = (request: NextRequest, maxAge: number) => ({
  httpOnly: true,
  secure: isHttpsRequest(request.headers, request.url),
  sameSite: "strict" as const,
  path: "/",
  maxAge,
});

/** Starts the staff session cookie. */
export function setSessionCookie(request: NextRequest, res: NextResponse, token: string, maxAgeSec: number) {
  res.cookies.set(SESSION_COOKIE, token, options(request, Math.max(1, Math.floor(maxAgeSec))));
}

export function clearSessionCookie(request: NextRequest, res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", options(request, 0));
}

/** Starts the website customer's session cookie. */
export function setCustomerCookie(request: NextRequest, res: NextResponse, token: string, maxAgeSec: number) {
  res.cookies.set(CUSTOMER_COOKIE, token, options(request, Math.max(1, Math.floor(maxAgeSec))));
}

export function clearCustomerCookie(request: NextRequest, res: NextResponse) {
  res.cookies.set(CUSTOMER_COOKIE, "", options(request, 0));
}
