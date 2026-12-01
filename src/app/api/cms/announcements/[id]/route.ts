import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { requireSiteEditor } from "../../../middleware/siteEditor";
import { AnnouncementService } from "../../../services/announcementService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/cms/announcements/:id — website editor: one announcement. */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  return successResponse(await AnnouncementService.get((await ctx.params).id));
});

/** PUT /api/cms/announcements/:id — website editor: save changes. */
export const PUT = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const editor = await requireSiteEditor(request);
  return successResponse(await AnnouncementService.update((await ctx.params).id, (await parseRequestBody(request)) ?? {}, editor), "Announcement saved");
});

/** DELETE /api/cms/announcements/:id — website editor: delete it. */
export const DELETE = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  await requireSiteEditor(request);
  await AnnouncementService.remove((await ctx.params).id);
  return successResponse({}, "Announcement deleted");
});
