import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { AnnouncementService } from "../../services/announcementService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/cms/announcements?page= — website editor: the pop-up announcements, newest first. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse(await AnnouncementService.list({ page: Number(request.nextUrl.searchParams.get("page")) || 1 }));
});

/** POST /api/cms/announcements — website editor: create an announcement. */
export const POST = handleErrors(async (request: NextRequest) => {
  const editor = await requireSiteEditor(request);
  return successResponse(await AnnouncementService.create((await parseRequestBody(request)) ?? {}, editor), "Announcement created", 201);
});
