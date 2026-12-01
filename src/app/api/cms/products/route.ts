import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { CatalogueAdminService } from "../../services/catalogueAdminService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/cms/products?q=&category=&status=active|hidden&page= — website editor: products, recently changed first. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  const sp = request.nextUrl.searchParams;
  return successResponse(await CatalogueAdminService.products({ q: sp.get("q") ?? undefined, category: sp.get("category") ?? undefined, status: sp.get("status") ?? undefined, page: Number(sp.get("page")) || 1 }));
});

/** POST /api/cms/products — website editor: create a product (prices in rupees, at least one category). */
export const POST = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await CatalogueAdminService.createProduct((await parseRequestBody(request)) ?? {}), "Product created", 201);
});
