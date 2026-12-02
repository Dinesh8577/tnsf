import { NextRequest } from "next/server";
import { requireDashboardAdmin } from "../../middleware/dashboardAdmin";
import { handleErrors } from "../../middleware/errorHandler";
import { DashboardService } from "../../services/dashboardService";
import CONSTANT from "../../utils/const";
import { successResponse } from "../../utils/helpers";

/** GET /api/dashboard/districts — super admin: the tenant's active districts, for the charts' district filter. */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireDashboardAdmin(request, CONSTANT.VIEW_ACCESS);
  return successResponse(await DashboardService.districts(viewer));
});
