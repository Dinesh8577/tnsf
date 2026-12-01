import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { successResponse } from "../../utils/helpers";

/** GET /api/cms/session — 200 with the editor's name when the caller may edit the website, 401 / 403 otherwise. */
export const GET = handleErrors(async (request: NextRequest) => {
  const editor = await requireSiteEditor(request);
  return successResponse({ editor });
});
