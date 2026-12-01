import { NextRequest } from "next/server";
import { StatusCodes } from "http-status-codes";
import { handleErrors } from "../../middleware/errorHandler";
import { legacyRequest, legacySuccess, type RouteContext } from "../../utils/legacyRequest";
import { createTokenUser } from "../../utils/helperMethods";
import { sessionHint, signSessionToken, verifySessionToken } from "../../utils/jwt";
import { setSessionCookie } from "../../utils/authCookies";
import CONSTANT from "../../utils/const";
import * as accountService from "../../services/accountService";

/**
 * POST /api/account/login
 * Public. Checks the credentials and starts a session: the signed token travels only in an HttpOnly cookie. The
 * `token` in the response is a display hint for the UI and authenticates nothing.
 */
export const POST = handleErrors(async (request: NextRequest, ctx: RouteContext) => {
  const req = await legacyRequest(request, ctx);
  const userDetails = await accountService.login(req.body);

  const token = await signSessionToken(createTokenUser(userDetails) as Record<string, unknown>);
  const session = await verifySessionToken(token);
  if (!session) throw new Error("Could not start a session");

  const response = legacySuccess(req, { ...userDetails, token: sessionHint(session.id, session.exp), tokenExpiry: session.exp }, CONSTANT.LOGIN_SUCCESS, StatusCodes.OK);
  setSessionCookie(request, response, token, session.exp - Math.floor(Date.now() / 1000));
  return response;
});
