import { handleErrors } from "../../../middleware/errorHandler";
import { MembershipService } from "../../../services/membershipService";
import { successResponse } from "../../../utils/helpers";

/** GET /api/shop/membership/options — public (website and app): the membership form's districts and choices. */
export const GET = handleErrors(async () => successResponse(await MembershipService.options()));
