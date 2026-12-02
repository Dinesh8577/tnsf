import { NextRequest } from "next/server";
import { handleErrors } from "../../../middleware/errorHandler";
import { CustomerService } from "../../../services/customerService";
import { MembershipService } from "../../../services/membershipService";
import { parseRequestBody, successResponse } from "../../../utils/helpers";

/** GET /api/shop/account/membership — signed-in customer: their TNSF membership (`{ membership }`, null when none). */
export const GET = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  return successResponse({ membership: await MembershipService.mine(c._id) });
});

/** PUT /api/shop/account/membership — signed-in customer: sends their membership details, or corrects them until TNSF activates it. */
export const PUT = handleErrors(async (request: NextRequest) => {
  const c = await CustomerService.requireCustomer(request);
  const { membership, created } = await MembershipService.save(c._id, (await parseRequestBody(request)) ?? {});
  return successResponse({ membership }, created ? "Your membership details have been sent." : "Your membership details have been updated.", created ? 201 : 200);
});
