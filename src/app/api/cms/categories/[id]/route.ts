import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../middleware/siteEditor";
import { CatalogueAdminService } from "../../../services/catalogueAdminService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** PUT /api/cms/categories/:id — website editor: rename, move or re-address a category (its products follow). */
export const PUT = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.updateCategory((await ctx.params).id, (await parseRequestBody(request)) ?? {}), "Category saved");
});

/** DELETE /api/cms/categories/:id — website editor: delete an empty category (no products, no sub-categories). */
export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  await CatalogueAdminService.removeCategory((await ctx.params).id);
  return successResponse({}, "Category deleted");
});
