import { NextRequest } from "next/server";
import { handleErrors } from "../../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../../middleware/siteEditor";
import { CmsService } from "../../../../services/cmsService";
import { successResponse } from "../../../../utils/helpers";

/** POST /api/cms/pages/:id/simplify — site editor: turns a section-layout page into a simple page (title, subtitle, content). */
export const POST = handleErrors(async (request: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const editor = await requireSiteEditor(request);
  return successResponse(await CmsService.simplify((await ctx.params).id, editor), "Converted to a simple page");
});
