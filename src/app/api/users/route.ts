import { NextRequest } from "next/server";
import { handleErrors } from "../middleware/errorHandler";
import { requireStaff } from "../middleware/staffAccess";
import { UserService } from "../services/userService";
import CONSTANT from "../utils/const";
import { parseRequestBody, successResponse } from "../utils/helpers";

/**
 * GET /api/users?page=&pageSize=&name=&email=&phoneNumber=&districtId=&sortBy=&sortOrder= — staff with view access: one
 * page of the users they look after (super admin: the tenant; state staff: their state; district staff: their districts).
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.VIEW_ACCESS);
  return successResponse(await UserService.list(viewer, Object.fromEntries(request.nextUrl.searchParams)));
});

/** POST /api/users — staff with create access: adds a state or district user, within the roles and places they may assign. */
export const POST = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.CREATE_ACCESS);
  const body = (await parseRequestBody(request)) ?? {};
  return successResponse(await UserService.create(viewer, body), "User created", 201);
});
