import { NextRequest } from "next/server";
import { isAppRequest } from "@/lib/csrf";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CUSTOMER_SESSION_SEC, CustomerService, publicCustomer } from "../../../services/customerService";
import { setCustomerCookie } from "../../../utils/authCookies";
import { clientIp, parseRequestBody, successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";

/**
 * POST /api/shop/account/login — anyone: customer sign-in (e-mail or user name + password) for the website and the app.
 * Browser: an HttpOnly session cookie. App request (`X-TNSF-Client: mobile`): a bearer token in the answer, no cookie.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = (await parseRequestBody(request)) ?? {};
  const ip = clientIp(request);
  const who = String(body.username ?? "").toLowerCase().slice(0, 120);
  // 10 tries per address and 5 per account per 15 minutes: slows guessing without locking real people out.
  if (isRateLimited(`cust-login-ip:${ip}`, 10, 15 * 60 * 1000) || isRateLimited(`cust-login:${who}`, 5, 15 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again in a few minutes.", 429);
  const customer = await CustomerService.login(body.username, body.password);
  const token = await CustomerService.session(customer);
  // The app gets the token in the answer (sent back as a bearer token); the browser gets it only as an HttpOnly cookie.
  if (isAppRequest(request.headers)) return successResponse({ token, tokenType: "Bearer", expiresIn: CUSTOMER_SESSION_SEC, customer: publicCustomer(customer) }, "Logged in");
  const res = successResponse({ customer: publicCustomer(customer) }, "Logged in");
  setCustomerCookie(request, res, token, CUSTOMER_SESSION_SEC);
  return res;
});
