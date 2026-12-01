import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../middleware/siteEditor";
import { CatalogueAdminService } from "../../../services/catalogueAdminService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/cms/products/:id — website editor: one product with its pictures and descriptions. */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.product((await ctx.params).id));
});

/** PUT /api/cms/products/:id — website editor: save changes (a product with options keeps its per-option prices). */
export const PUT = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.updateProduct((await ctx.params).id, (await parseRequestBody(request)) ?? {}), "Product saved");
});

/** DELETE /api/cms/products/:id — website editor: delete a product. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  await CatalogueAdminService.removeProduct((await ctx.params).id);
  return successResponse({}, "Product deleted");
});
