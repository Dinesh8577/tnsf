import { NextRequest } from "next/server";
import { requireDashboardAdmin } from "../../../middleware/dashboardAdmin";
import { handleErrors } from "../../../middleware/errorHandler";
import { DashboardService } from "../../../services/dashboardService";
import CONSTANT from "../../../utils/const";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/dashboard/thulir-members/:id — super admin: activate or deactivate a Thulir member. Body: { isActive, paymentReferenceId? }. */
export const PATCH = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const viewer = await requireDashboardAdmin(request, CONSTANT.EDIT_ACCESS);
  const { id } = await ctx.params;
  const body = (await parseRequestBody(request)) ?? {};
  return successResponse(await DashboardService.setMemberStatus(viewer, "thulir", id, body), "Thulir member status updated");
});
