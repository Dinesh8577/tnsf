import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { CatalogueAdminService } from "../../services/catalogueAdminService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/cms/categories — website editor: every product category, by name, with its product count. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.categories());
});

/** POST /api/cms/categories — website editor: create a category. Body: { name, slug?, parentSlug?, image? }. */
export const POST = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.createCategory((await parseRequestBody(request)) ?? {}), "Category created", 201);
});
