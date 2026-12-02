import { NextRequest } from "next/server";
import { requireDashboardAdmin } from "../../../middleware/dashboardAdmin";
import { handleErrors } from "../../../middleware/errorHandler";
import { DashboardService } from "../../../services/dashboardService";
import CONSTANT from "../../../utils/const";
import { successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ chart: string }> };

/** GET /api/dashboard/charts/:chart?district= — super admin: one dashboard chart's bars (all districts, or one). */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const viewer = await requireDashboardAdmin(request, CONSTANT.VIEW_ACCESS);
  const { chart } = await ctx.params;
  return successResponse(await DashboardService.chart(viewer, chart, request.nextUrl.searchParams.get("district")));
});
