import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { CartService } from "../../../services/cartService";
import { CustomerService } from "../../../services/customerService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

/**
 * GET /api/shop/account/cart — anyone: the signed-in customer's cart with current prices (website cookie or app token).
 * A visitor who is not signed in gets `{ signedIn: false, items: [], count: 0, subtotal: 0 }`, so every page can ask.
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.fromRequest(request);
  if (!c) return successResponse({ signedIn: false, items: [], count: 0, subtotal: 0 });
  return successResponse({ signedIn: true, ...(await CartService.view(c)) });
});

/** POST /api/shop/account/cart { slug, variationId?, qty? } or { items: [...] } — signed-in customer: adds to the cart. */
export const POST = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ signedIn: true, ...(await CartService.add(c, (await parseRequestBody(request)) ?? {})) }, "Added to your cart");
});

/** PUT /api/shop/account/cart { slug, variationId?, qty } — signed-in customer: sets a line's quantity (0 removes it). */
export const PUT = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ signedIn: true, ...(await CartService.setQty(c, (await parseRequestBody(request)) ?? {})) }, "Cart updated");
});

/** DELETE /api/shop/account/cart — signed-in customer: empties the cart. */
export const DELETE = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ signedIn: true, ...(await CartService.clear(c)) }, "Cart emptied");
});
