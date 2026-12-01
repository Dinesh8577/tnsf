import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { legacyRequest, legacySuccess, type RouteContext } from "../../utils/legacyRequest";
import { StatusCodes } from "http-status-codes";
import CONSTANT from "../../utils/const";
import * as accountService from "../../services/accountService";

/**
 * POST /api/account/reset-password
 * Public.
 */
export const POST = handleErrors(async (request: NextRequest, ctx: RouteContext) => {
  const req = await legacyRequest(request, ctx);
  const parameter = req.body;
  const result = await accountService.resetPassword(parameter);
  return legacySuccess(req,
    result,
    CONSTANT.PASSWORD_CHANGED_SUCCESS,
    StatusCodes.OK
  );
});
