import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { legacyRequest, legacySuccess, type RouteContext } from "../../utils/legacyRequest";
import { StatusCodes } from "http-status-codes";
import CONSTANT from "../../utils/const";
import * as accountService from "../../services/accountService";

/**
 * GET /api/account/verify-reset-token
 * Public.
 */
export const GET = handleErrors(async (request: NextRequest, ctx: RouteContext) => {
  const req = await legacyRequest(request, ctx);
  const parameter = req.query;
  const result = await accountService.verifyToken(parameter);
  return legacySuccess(req,
    result,
    CONSTANT.TOKEN_VERIFICATION_MESSAGE,
    StatusCodes.OK
  );
});
