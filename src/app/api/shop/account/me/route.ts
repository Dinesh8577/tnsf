import { NextRequest } from "next/server";
import { isAppRequest } from "@/lib/csrf";
import { handleErrors } from "../../../middleware/errorHandler";
import { CUSTOMER_SESSION_SEC, CustomerService, publicCustomer } from "../../../services/customerService";
import { setCustomerCookie } from "../../../utils/authCookies";
import { successResponse } from "../../../utils/helpers";

/** GET /api/shop/account/me — the signed-in customer (or `customer: null`). PUT updates name, phone, e-mail, password. */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.fromRequest(request);
  return successResponse({ customer: c ? publicCustomer(c) : null });
});

export const PUT = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  const body = await request.json().catch(() => ({}));
  const updated = await CustomerService.updateDetails(c, body ?? {});
  // A new password signs older sessions out: keep this browser or app signed in with a fresh session.
  if (!body?.newPassword) return successResponse({ customer: publicCustomer(updated) }, "Account details changed successfully.");
  const token = await CustomerService.session(updated);
  if (isAppRequest(request.headers)) return successResponse({ customer: publicCustomer(updated), token, tokenType: "Bearer", expiresIn: CUSTOMER_SESSION_SEC }, "Account details changed successfully.");
  const res = successResponse({ customer: publicCustomer(updated) }, "Account details changed successfully.");
  setCustomerCookie(request, res, token, CUSTOMER_SESSION_SEC);
  return res;
});
