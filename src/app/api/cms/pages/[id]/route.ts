import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../middleware/siteEditor";
import { CmsService } from "../../../services/cmsService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/cms/pages/:id — the full page (layout included). `id` may also be `wp-<number>` (e.g. wp-1804 for the home page). */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  const { id } = await ctx.params;
  return successResponse(await CmsService.get(id));
});

export const PUT = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const editor = await requireSiteEditor(request);
  const { id } = await ctx.params;
  return successResponse(await CmsService.update(id, (await parseRequestBody(request)) ?? {}, editor), "Page saved");
});

export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  const { id } = await ctx.params;
  await CmsService.remove(id);
  return successResponse({}, "Page deleted");
});
