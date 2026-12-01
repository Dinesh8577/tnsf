import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { clientIp, parseRequestBody, successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";
import { ShopOrderService } from "../../../services/shopOrderService";

/**
 * POST /api/shop/checkout/verify
 * Public. Confirms a Razorpay payment by its signature and marks the order as paid.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = await parseRequestBody(request);
  if (isRateLimited(`verify:${clientIp(request)}`, 30, 60 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again later.", 429);
  const result = await ShopOrderService.verify(body ?? {});
  if (!result) throw new ApiError("Order not found", 404);
  return successResponse(result, "Payment confirmed");
});
