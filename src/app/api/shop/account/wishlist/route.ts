import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { WishlistService } from "../../../services/wishlistService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

/**
 * GET /api/shop/account/wishlist — anyone: the signed-in customer's saved products (website cookie or app token).
 * A visitor who is not signed in gets `{ signedIn: false, items: [] }`, so every page can ask without an error.
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.fromRequest(request);
  if (!c) return successResponse({ signedIn: false, items: [] });
  return successResponse({ signedIn: true, ...(await WishlistService.list(c)) });
});

/** POST /api/shop/account/wishlist { slug } or { slugs: [...] } — signed-in customer: saves products; answers the wishlist. */
export const POST = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ signedIn: true, ...(await WishlistService.add(c, (await parseRequestBody(request)) ?? {})) }, "Added to your wishlist");
});
