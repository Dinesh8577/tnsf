import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { clientIp, parseRequestBody, successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";

/** POST /api/shop/account/lost-password — anyone: e-mails a reset link to the matching customer account, if there is one. */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = (await parseRequestBody(request)) ?? {};
  const who = String(body.user_login ?? "").toLowerCase().slice(0, 120);
  // 5 requests per address per 15 minutes and 3 per account per hour: enough for a real person, too few to flood an inbox.
  if (isRateLimited(`cust-lost-ip:${clientIp(request)}`, 5, 15 * 60 * 1000) || isRateLimited(`cust-lost:${who}`, 3, 60 * 60 * 1000)) {
    throw new ApiError("Too many attempts. Please try again in a few minutes.", 429);
  }
  await CustomerService.lostPassword(body.user_login);
  return successResponse(null, "Password reset email has been sent.");
});
