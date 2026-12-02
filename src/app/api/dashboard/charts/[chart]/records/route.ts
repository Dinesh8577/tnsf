import { NextRequest, NextResponse } from "next/server";
import { requireDashboardAdmin } from "../../../../middleware/dashboardAdmin";
import { handleErrors } from "../../../../middleware/errorHandler";
import { DashboardService } from "../../../../services/dashboardService";
import CONSTANT from "../../../../utils/const";
import { successResponse } from "../../../../utils/helpers";

type Ctx = { params: Promise<{ chart: string }> };

/**
 * GET /api/dashboard/charts/:chart/records?bar=&district=&page=&pageSize= — super admin: the records behind one bar,
 * a page at a time. With `format=csv` it answers all of them (at most 5000) as a spreadsheet download.
 */
export const GET = handleErrors(async (request: NextRequest, ctx: Ctx) => {
  const viewer = await requireDashboardAdmin(request, CONSTANT.VIEW_ACCESS);
  const { chart } = await ctx.params;
  const sp = request.nextUrl.searchParams;
  const opts = { bar: sp.get("bar") ?? "", district: sp.get("district") };
  if (sp.get("format") === "csv") {
    const { filename, csv } = await DashboardService.exportCsv(viewer, chart, opts);
    return new NextResponse(csv, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "no-store" },
    });
  }
  return successResponse(await DashboardService.records(viewer, chart, { ...opts, page: Number(sp.get("page")), pageSize: Number(sp.get("pageSize")) }));
});
