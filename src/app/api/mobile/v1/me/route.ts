/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest } from "next/server";
import { authenticate } from "../../../middleware/auth";
import { ApiError, handleErrors } from "../../../middleware/errorHandler";
import { CustomerService, publicCustomer } from "../../../services/customerService";
import CONSTANT from "../../../utils/const";
import { successResponse } from "../../../utils/helpers";

/**
 * GET /api/mobile/v1/me — signed-in app user: who the bearer token belongs to. Customer and staff tokens are different
 * kinds, so a token is only ever one of the two. Answers 401 when the token is missing, expired or revoked.
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const customer = await CustomerService.fromRequest(request);
  if (customer) return successResponse({ type: "customer", customer: publicCustomer(customer) });
  let staff: any;
  try {
    staff = await authenticate(request, CONSTANT.COMMON_ACCESS);
  } catch {
    throw new ApiError("Please sign in again.", 401);
  }
  const u = staff.userId ?? {};
  const role = staff.roleId?.role;
  const access: string[] = staff.access ?? [];
  return successResponse({
    type: "staff",
    user: { id: String(u._id), email: u.email, firstName: u.firstName, lastName: u.lastName, role, access },
    canEditSite: role === CONSTANT.SUPER_ADMIN_ROLE && access.includes(CONSTANT.EDIT_ACCESS),
  });
});
