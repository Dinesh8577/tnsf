import { NextRequest } from "next/server";
import { requireDashboardAdmin } from "../../middleware/dashboardAdmin";
import { handleErrors } from "../../middleware/errorHandler";
import { DashboardService } from "../../services/dashboardService";
import CONSTANT from "../../utils/const";
import { successResponse } from "../../utils/helpers";

/**
 * GET /api/dashboard/memberships?q=&district=&status=active|inactive&source=website|portal&page=&pageSize= — super admin:
 * the Membership List (the tenant's memberships, newest first).
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireDashboardAdmin(request, CONSTANT.VIEW_ACCESS);
  const sp = request.nextUrl.searchParams;
  return successResponse(
    await DashboardService.membershipList(viewer, { q: sp.get("q"), district: sp.get("district"), status: sp.get("status"), source: sp.get("source"), page: Number(sp.get("page")) || 1, pageSize: Number(sp.get("pageSize")) || undefined })
  );
});
