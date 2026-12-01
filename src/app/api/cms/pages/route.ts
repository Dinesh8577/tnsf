import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { CmsService } from "../../services/cmsService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/cms/pages?q=&status=&type=&page= — the website's pages and posts. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  const sp = request.nextUrl.searchParams;
  const result = await CmsService.list({ q: sp.get("q") ?? undefined, status: sp.get("status") ?? undefined, type: sp.get("type") ?? undefined, page: Math.max(1, Number(sp.get("page")) || 1) });
  return successResponse(result);
});

/** POST /api/cms/pages — create a page (blank, or a copy of an existing page via `from`). */
export const POST = handleErrors(async (request: NextRequest) => {
  const editor = await requireSiteEditor(request);
  const page = await CmsService.create((await parseRequestBody(request)) ?? {}, editor);
  return successResponse(page, "Page created", 201);
});
