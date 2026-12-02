import { NextRequest, NextResponse } from "next/server";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { requireStaff } from "../../../middleware/staffAccess";
import { ProfileService } from "../../../services/profileService";
import CONSTANT from "../../../utils/const";
import { successResponse } from "../../../utils/helpers";
import { isRateLimited } from "../../../utils/rateLimit";

/** GET /api/account/profile/picture — any signed-in staff member: their own profile picture (404 when none). */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.COMMON_ACCESS);
  const picture = await ProfileService.picture(viewer);
  return new NextResponse(new Uint8Array(picture.body), {
    headers: { "Content-Type": picture.contentType, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" },
  });
});

/** PUT /api/account/profile/picture (multipart, field "file") — any signed-in staff member: sets their profile picture. */
export const PUT = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.COMMON_ACCESS);
  if (isRateLimited(`profile-picture:${viewer.userId}`, 20, 60 * 60 * 1000)) throw new ApiError("Too many uploads. Please try again later.", 429);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new ApiError("Choose a picture to upload.", 400);
  const saved = await ProfileService.setPicture(viewer, { originalname: file.name, size: file.size, buffer: Buffer.from(await file.arrayBuffer()) });
  return successResponse(saved, "Profile picture updated");
});
