import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { SiteSettingsService } from "../../services/siteSettingsService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/cms/settings — header, footer and notice-strip content. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await SiteSettingsService.get());
});

/** PUT /api/cms/settings — save it (validated and cleaned on the server). */
export const PUT = handleErrors(async (request: NextRequest) => {
  const editor = await requireSiteEditor(request);
  return successResponse(await SiteSettingsService.save(await parseRequestBody(request), editor), "Saved");
});

/** DELETE /api/cms/settings — go back to the original site content. */
export const DELETE = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await SiteSettingsService.reset(), "Restored the original content");
});
