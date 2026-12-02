import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireStaff } from "../../middleware/staffAccess";
import { UserService } from "../../services/userService";
import CONSTANT from "../../utils/const";
import { successResponse } from "../../utils/helpers";

/** GET /api/users/options — staff with view access: the roles, states, districts and permissions they may use. */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.VIEW_ACCESS);
  return successResponse(await UserService.options(viewer));
});
