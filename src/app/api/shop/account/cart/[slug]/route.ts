import { NextRequest } from "next/server";
import { handleErrors } from "../../../../middleware/errorHandler";
import { CartService } from "../../../../services/cartService";
import { CustomerService } from "../../../../services/customerService";
import { successResponse } from "../../../../utils/helpers";

/** DELETE /api/shop/account/cart/:slug?variationId= — signed-in customer: removes one option, or the whole product without it. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: { params: Promise<{ slug: string }> }) => {
  const c = await CustomerService.requireCustomer(request);
  const { slug } = await ctx.params;
  const variationId = request.nextUrl.searchParams.get("variationId");
  return successResponse({ signedIn: true, ...(await CartService.remove(c, decodeURIComponent(slug), variationId)) }, "Removed from your cart");
});
