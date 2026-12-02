import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../middleware/errorHandler";
import { requireStaff } from "../../middleware/staffAccess";
import { ProfileService } from "../../services/profileService";
import CONSTANT from "../../utils/const";
import { parseRequestBody, successResponse } from "../../utils/helpers";
import { isRateLimited } from "../../utils/rateLimit";

/** POST /api/account/change-password — any signed-in staff member: changes their password; every session then ends. */
export const POST = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.COMMON_ACCESS);
  if (isRateLimited(`change-password:${viewer.userId}`, 10, 15 * 60 * 1000)) throw new ApiError("Too many attempts. Please wait 15 minutes and try again.", 429);
  const body = (await parseRequestBody(request)) ?? {};
  await ProfileService.changePassword(viewer, body);
  return successResponse({}, "Password changed. Sign in again with your new password.");
});
