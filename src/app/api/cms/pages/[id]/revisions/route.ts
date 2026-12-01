import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../../middleware/siteEditor";
import { CmsService } from "../../../../services/cmsService";
import { parseRequestBody, successResponse } from "../../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/cms/pages/:id/revisions — earlier saved versions (newest first). */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  return successResponse({ revisions: await CmsService.revisions((await ctx.params).id) });
});

/** POST /api/cms/pages/:id/revisions { index } — put an earlier version back (the current one is kept as a new revision). */
export const POST = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const editor = await requireSiteEditor(request);
  const body = (await parseRequestBody(request)) ?? {};
  const index = Number(body.index);
  if (!Number.isInteger(index) || index < 0) throw new ApiError("Choose a version to restore", 400);
  return successResponse(await CmsService.restore((await ctx.params).id, index, editor), "Version restored");
});
