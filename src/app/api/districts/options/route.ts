import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireStaff } from "../../middleware/staffAccess";
import { DistrictService } from "../../services/districtService";
import CONSTANT from "../../utils/const";
import { successResponse } from "../../utils/helpers";

/** GET /api/districts/options — staff with view access: whether they may add districts, and the state list (Tamil Nadu only). */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.VIEW_ACCESS);
  return successResponse(await DistrictService.options(viewer));
});
