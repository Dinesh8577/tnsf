import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../middleware/errorHandler";
import { CustomerService } from "../../services/customerService";
import { ReviewService } from "../../services/reviewService";
import { clientIp, parseRequestBody, successResponse } from "../../utils/helpers";
import { isRateLimited } from "../../utils/rateLimit";

/** POST /api/shop/reviews — anyone: submits a product review, held until an editor approves it. */
export const POST = handleErrors(async (request: NextRequest) => {
  // 5 reviews per address per hour: plenty for a real reader, too few to flood the editor's queue.
  if (isRateLimited(`review-ip:${clientIp(request)}`, 5, 60 * 60 * 1000)) throw new ApiError("Too many reviews from here. Please try again later.", 429);
  const body = (await parseRequestBody(request)) ?? {};
  await ReviewService.submit(body, await CustomerService.fromRequest(request));
  return successResponse(null, "Your review is awaiting approval", 201);
});
