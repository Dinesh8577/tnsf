import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { CmsService } from "../../services/cmsService";
import { clientIp, successResponse } from "../../utils/helpers";
import { isRateLimited } from "../../utils/rateLimit";

/** GET /api/cms/media?q= — images and PDFs in the uploads library, newest first. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return successResponse({ files: await CmsService.listMedia(request.nextUrl.searchParams.get("q") ?? "") });
});

/** POST /api/cms/media (multipart, field "file") — add an image or PDF to the library. */
export const POST = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  if (isRateLimited(`cms-upload:${clientIp(request)}`, 60, 60 * 60 * 1000)) throw new ApiError("Too many uploads. Please try again later.", 429);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new ApiError("Choose a file to upload", 400);
  const saved = await CmsService.upload({ originalname: file.name, size: file.size, buffer: Buffer.from(await file.arrayBuffer()) });
  CmsService.resetMediaIndex();
  return successResponse(saved, "File uploaded", 201);
});
