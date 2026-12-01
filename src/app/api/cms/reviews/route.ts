import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { ReviewService } from "../../services/reviewService";
import { successResponse } from "../../utils/helpers";

/** GET /api/cms/reviews?status=pending|approved&page= — website editor: product reviews, newest first. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  const sp = request.nextUrl.searchParams;
  return successResponse(await ReviewService.list({ status: sp.get("status") ?? undefined, page: Number(sp.get("page")) || 1 }));
});
