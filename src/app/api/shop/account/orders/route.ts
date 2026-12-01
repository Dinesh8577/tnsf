import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { successResponse } from "../../../utils/helpers";

/** GET /api/shop/account/orders — the signed-in customer's orders, newest first. */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ orders: await CustomerService.orders(c) });
});
