import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../middleware/errorHandler";
import { clientIp, parseRequestBody, successResponse } from "../../utils/helpers";
import { isRateLimited } from "../../utils/rateLimit";
import { CustomerService } from "../../services/customerService";
import { ShopOrderService } from "../../services/shopOrderService";

/**
 * POST /api/shop/checkout
 * Public. Prices the cart on the server, saves a pending order and opens a Razorpay order for it.
 * (The proxy already enforced same-origin + CSRF for this state-changing request.)
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = await parseRequestBody(request);
  if (isRateLimited(`checkout:${clientIp(request)}`, 20, 60 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again later.", 429);
  const customer = await CustomerService.fromRequest(request); // links the order to the signed-in customer, if any
  const result = await ShopOrderService.checkout({ ...(body ?? {}), customer: customer ?? undefined });
  return successResponse(result, "Order created", 201);
});
