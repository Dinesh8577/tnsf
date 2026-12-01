import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { clientIp, parseRequestBody, successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";

/** POST /api/shop/account/reset-password — anyone holding a valid reset link: sets a new customer password. */
export const POST = handleErrors(async (request: NextRequest) => {
  if (isRateLimited(`cust-reset-ip:${clientIp(request)}`, 10, 15 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again in a few minutes.", 429);
  const body = (await parseRequestBody(request)) ?? {};
  await CustomerService.resetPassword({ id: body.id, key: body.key, password: body.password_1, confirm: body.password_2 });
  return successResponse(null, "Your password has been reset successfully.");
});
