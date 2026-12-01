import type { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { clearCustomerCookie } from "../../../utils/authCookies";
import { successResponse } from "../../../utils/helpers";

/** POST /api/shop/account/logout */
export const POST = handleErrors(async (request: NextRequest) => {
  const res = successResponse({}, "Logged out");
  clearCustomerCookie(request, res);
  return res;
});
