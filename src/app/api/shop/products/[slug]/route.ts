import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { CatalogueService } from "../../../services/catalogueService";
import { successResponse } from "../../../utils/helpers";

/** GET /api/shop/products/:slug — public (website and app): one product with its options, description and approved reviews. */
export const GET = handleErrors(async (_request: NextRequest, ctx: { params: Promise<{ slug: string }> }) => {
  const { slug } = await ctx.params;
  return successResponse(await CatalogueService.product(decodeURIComponent(slug)));
});
