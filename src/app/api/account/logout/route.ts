import { NextResponse, type NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { clearSessionCookie } from "../../utils/authCookies";

/**
 * POST /api/account/logout
 * Ends the session by expiring the HttpOnly cookie. Safe to call when already signed out.
 */
export const POST = handleErrors(async (request: NextRequest) => {
  const response = NextResponse.json({ success: true, statusCode: 200, message: "Signed out", resultObject: {} });
  clearSessionCookie(request, response);
  return response;
});
