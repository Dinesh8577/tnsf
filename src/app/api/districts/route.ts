import { NextRequest } from "next/server";
import { handleErrors } from "../middleware/errorHandler";
import { requireStaff } from "../middleware/staffAccess";
import { DistrictService } from "../services/districtService";
import CONSTANT from "../utils/const";
import { parseRequestBody, successResponse } from "../utils/helpers";

/**
 * GET /api/districts?page=&pageSize=&search=&sortBy=&sortOrder= — staff with view access: one page of the districts they
 * look after (super admin: the tenant; state and district staff: their state).
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.VIEW_ACCESS);
  return successResponse(await DistrictService.list(viewer, Object.fromEntries(request.nextUrl.searchParams)));
});

/** POST /api/districts — staff with create access: adds a district to Tamil Nadu (the state is fixed). */
export const POST = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.CREATE_ACCESS);
  const body = (await parseRequestBody(request)) ?? {};
  return successResponse(await DistrictService.create(viewer, body), "District created", 201);
});
