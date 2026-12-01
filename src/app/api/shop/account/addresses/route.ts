import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { UserAddressService } from "../../../services/userAddressService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

/** GET /api/shop/account/addresses — signed-in customer: their billing address and saved shipping addresses (the default first): `{ billing, shipping }`. */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse(await UserAddressService.book(c));
});

/** Where a new address is saved: the billing address, a new shipping address, or both at once. */
const ADDRESS_TYPES = ["shipping", "billing", "both"] as const;

/**
 * POST /api/shop/account/addresses — signed-in customer: saves an address. `type` says what it is:
 * - `shipping` (default): a new saved shipping address (`isDefault: true` makes it the default);
 * - `billing`: replaces the billing address (phone required; e-mail defaults to the account's);
 * - `both`: the same address as the billing address and a new shipping address (handy for the very first address).
 * Answers `{ billing, shipping }`.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  let c = await CustomerService.requireCustomer(request);
  const input: Record<string, unknown> = (await parseRequestBody(request)) ?? {};
  const type = input.type ?? "shipping";
  if (!ADDRESS_TYPES.includes(type as (typeof ADDRESS_TYPES)[number])) throw new ApiError("type must be shipping, billing or both.", 400);
  if (type !== "shipping") {
    if (!input.email) input.email = c.email;
    c = await CustomerService.updateBilling(c, input);
    if (type === "billing") return successResponse(await UserAddressService.book(c), "Address saved.", 201);
  }
  return successResponse(await UserAddressService.create(c, input), "Address saved.", 201);
});
