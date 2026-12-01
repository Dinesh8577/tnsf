import { NextRequest } from "next/server";
import { isAppRequest } from "@/lib/csrf";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CUSTOMER_SESSION_SEC, CustomerService, publicCustomer } from "../../../services/customerService";
import { setCustomerCookie } from "../../../utils/authCookies";
import { clientIp, parseRequestBody, successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";

/**
 * POST /api/shop/account/register — anyone: creates a customer account and signs it in, for the website (cookie) and the
 * app (bearer token in the answer, no cookie).
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = (await parseRequestBody(request)) ?? {};
  if (isRateLimited(`cust-register:${clientIp(request)}`, 5, 60 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again later.", 429);
  const customer = await CustomerService.register(body);
  const token = await CustomerService.session(customer);
  // The app gets the token in the answer (sent back as a bearer token); the browser gets it only as an HttpOnly cookie.
  if (isAppRequest(request.headers)) return successResponse({ token, tokenType: "Bearer", expiresIn: CUSTOMER_SESSION_SEC, customer: publicCustomer(customer) }, "Account created", 201);
  const res = successResponse({ customer: publicCustomer(customer) }, "Account created", 201);
  setCustomerCookie(request, res, token, CUSTOMER_SESSION_SEC);
  return res;
});
