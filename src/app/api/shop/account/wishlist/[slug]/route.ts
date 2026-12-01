import { NextRequest } from "next/server";
import { handleErrors } from "../../../../middleware/errorHandler";
import { CustomerService } from "../../../../services/customerService";
import { WishlistService } from "../../../../services/wishlistService";
import { successResponse } from "../../../../utils/helpers";

/** DELETE /api/shop/account/wishlist/:slug — signed-in customer: removes a saved product; answers the wishlist. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: { params: Promise<{ slug: string }> }) => {
  const c = await CustomerService.requireCustomer(request);
  const { slug } = await ctx.params;
  return successResponse({ signedIn: true, ...(await WishlistService.remove(c, decodeURIComponent(slug))) }, "Removed from your wishlist");
});
