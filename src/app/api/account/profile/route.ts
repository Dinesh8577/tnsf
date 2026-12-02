import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireStaff } from "../../middleware/staffAccess";
import { ProfileService } from "../../services/profileService";
import CONSTANT from "../../utils/const";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** GET /api/account/profile — any signed-in staff member: their own profile. */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.COMMON_ACCESS);
  return successResponse(await ProfileService.get(viewer));
});

/** PATCH /api/account/profile — any signed-in staff member: saves their own name, gender, birth date and numbers. */
export const PATCH = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.COMMON_ACCESS);
  const body = (await parseRequestBody(request)) ?? {};
  return successResponse(await ProfileService.update(viewer, body), "Profile updated");
});
