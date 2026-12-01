import { createHash, timingSafeEqual } from "node:crypto";
import { bearerToken, isAppRequest } from "@/lib/csrf";
import { verifyCustomerToken, verifySessionToken } from "../utils/jwt";
import { ApiError } from "./errorHandler";

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Whether the token is the app's own token (MOBILE_APP_TOKEN), compared in constant time. */
export function isAppToken(token: string): boolean {
  const expected = process.env.MOBILE_APP_TOKEN;
  if (!expected) return false;
  return timingSafeEqual(digest(token), digest(expected));
}

/**
 * Every mobile app request carries a token: the app token (MOBILE_APP_TOKEN, built into the app) while nobody is
 * signed in, and the customer's or staff member's sign-in token afterwards. Anything else is refused before the route
 * runs. Website requests (cookies + CSRF header, no app header or bearer token) are not affected.
 * Who may do what is still checked by each route from the database; this only decides whether the caller is our app.
 */
export async function requireAppAccess(request: Request): Promise<void> {
  if (!isAppRequest(request.headers)) return;
  const token = bearerToken(request.headers);
  if (!token) throw new ApiError("Send the app token, or your sign-in token, as Authorization: Bearer <token>.", 401);
  if (isAppToken(token)) return;
  if ((await verifyCustomerToken(token)) || (await verifySessionToken(token))) return;
  throw new ApiError("Please sign in again.", 401);
}
