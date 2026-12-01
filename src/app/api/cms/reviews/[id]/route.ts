import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../middleware/siteEditor";
import { ReviewService } from "../../../services/reviewService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/cms/reviews/:id — website editor: approve (or unapprove) a review. Body: { status }. */
export const PATCH = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  const body = (await parseRequestBody(request)) ?? {};
  await ReviewService.setStatus((await ctx.params).id, body.status);
  return successResponse({}, body.status === "approved" ? "Review approved" : "Review hidden");
});

/** DELETE /api/cms/reviews/:id — website editor: delete a review. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  await ReviewService.remove((await ctx.params).id);
  return successResponse({}, "Review deleted");
});
