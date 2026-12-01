import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { legacyRequest, legacySuccess, type RouteContext } from "../../utils/legacyRequest";
import { StatusCodes } from "http-status-codes";
import CONSTANT from "../../utils/const";
import * as paymentsService from "../../services/paymentsService";

/**
 * POST /api/payments/webhooks-razorpay
 * Called by an external service (no session).
 */
export const POST = handleErrors(async (request: NextRequest, ctx: RouteContext) => {
  const req = await legacyRequest(request, ctx);
  const payment = await paymentsService.razorpayWebhook(req)
  return legacySuccess(req,payment,CONSTANT.PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY,StatusCodes.OK)
});
