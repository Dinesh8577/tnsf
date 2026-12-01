/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest } from "next/server";
import { ApiError, handleErrors } from "../../../../../middleware/errorHandler";
import * as accountService from "../../../../../services/accountService";
import CONSTANT from "../../../../../utils/const";
import { createTokenUser } from "../../../../../utils/helperMethods";
import { clientIp, parseRequestBody, successResponse } from "../../../../../utils/helpers";
import { signSessionToken, verifySessionToken } from "../../../../../utils/jwt";
import { isRateLimited } from "../../../../../utils/rateLimit";

/**
 * POST /api/mobile/v1/auth/staff/login — anyone: a staff member (admin) signs in to the app with e-mail and password.
 * Same checks and lock-out as the admin portal; answers a bearer token instead of a cookie.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  if (isRateLimited(`staff-login-ip:${clientIp(request)}`, 10, 15 * 60 * 1000)) throw new ApiError("Too many attempts. Please try again in a few minutes.", 429);
  const body = (await parseRequestBody(request)) ?? {};
  const user: any = await accountService.login({ email: body.email, password: body.password });
  const token = await signSessionToken(createTokenUser(user) as Record<string, unknown>);
  const session = await verifySessionToken(token);
  if (!session) throw new ApiError("Could not start a session. Please try again.", 500);
  const access: string[] = user.access ?? [];
  return successResponse(
    {
      token,
      tokenType: "Bearer",
      expiresIn: session.exp - Math.floor(Date.now() / 1000),
      user: { id: String(user.id), email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role, access },
      canEditSite: user.role === CONSTANT.SUPER_ADMIN_ROLE && access.includes(CONSTANT.EDIT_ACCESS),
    },
    CONSTANT.LOGIN_SUCCESS
  );
});
