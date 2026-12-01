import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../middleware/errorHandler";
import { clientIp, parseRequestBody, successResponse } from "../utils/helpers";
import { isRateLimited } from "../utils/rateLimit";
import { ContactService } from "../services/contactService";

/**
 * POST /api/contact
 * Public contact form. State-changing, so the proxy already enforced same-origin + CSRF before this runs.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const body = await parseRequestBody(request);


  // 5 messages per address per hour.
  if (isRateLimited(`contact:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
    throw new ApiError("Too many messages. Please try again later.", 429);
  }

  await ContactService.submit(body ?? {});
  return successResponse({ received: true }, "Thank you for contacting us. We will get back to you soon.", 201);
});
