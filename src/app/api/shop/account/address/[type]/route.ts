import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../../middleware/errorHandler";
import { CustomerService, publicCustomer } from "../../../../services/customerService";
import { UserAddressService } from "../../../../services/userAddressService";
import { parseRequestBody, successResponse } from "../../../../utils/helpers";

/**
 * PUT /api/shop/account/address/billing — signed-in customer: saves their billing address; answers the account and every
 * address (`{ customer, billing, shipping }`). Shipping addresses (several per customer) use /api/shop/account/addresses.
 */
export const PUT = handleErrors(async (request: NextRequest, ctx: { params: Promise<{ type: string }> }) => {
  const c = await CustomerService.requireCustomer(request);
  const { type } = await ctx.params;
  if (type === "shipping") throw new ApiError("Shipping addresses are saved with /api/shop/account/addresses.", 400);
  if (type !== "billing") throw new ApiError("Unknown address type.", 400);
  const updated = await CustomerService.updateBilling(c, (await parseRequestBody(request)) ?? {});
  return successResponse({ customer: publicCustomer(updated), ...(await UserAddressService.book(updated)) }, "Address changed successfully.");
});
