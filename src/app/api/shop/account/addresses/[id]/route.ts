import { NextRequest } from "next/server";
import { handleErrors } from "../../../../middleware/errorHandler";
import { CustomerService } from "../../../../services/customerService";
import { UserAddressService } from "../../../../services/userAddressService";
import { parseRequestBody, successResponse } from "../../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** PUT /api/shop/account/addresses/:id — signed-in customer: changes one of their shipping addresses (`isDefault: true` makes it the default); answers `{ billing, shipping }`. */
export const PUT = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse(await UserAddressService.update(c, (await ctx.params).id, (await parseRequestBody(request)) ?? {}), "Address changed successfully.");
});

/** DELETE /api/shop/account/addresses/:id — signed-in customer: deletes one of their shipping addresses (past orders keep their copy); answers `{ billing, shipping }`. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse(await UserAddressService.remove(c, (await ctx.params).id), "Address deleted.");
});
