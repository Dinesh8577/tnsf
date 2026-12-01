/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/authConfig";
import { bearerToken, isAppRequest } from "@/lib/csrf";
import CONSTANT from "../utils/const";
import * as customError from "../utils/customError";
import * as userRoleRepository from "../repositories/userRoleRepository";
import { verifySessionToken, type SessionPayload } from "../utils/jwt";

/**
 * The staff session token. A browser sends it in the HttpOnly cookie; the mobile app (see isAppRequest) sends it as
 * `Authorization: Bearer <token>`. Each kind of request is read only one way, so an app request never rides on cookies
 * and a browser page cannot authenticate with a token it got hold of.
 */
export function extractToken(request: NextRequest): string | null {
  if (isAppRequest(request.headers)) return bearerToken(request.headers);
  return request.cookies?.get(SESSION_COOKIE)?.value ?? null;
}

/** Signature-checked session payload for the request, or null when signed out / expired / tampered. */
export async function readSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = extractToken(request);
  return token ? verifySessionToken(token) : null;
}

/**
 * Authenticates the request and checks it holds one of `requiredPermission`. The user, role and access list always
 * come from the database (never the token), so a demotion or deactivation applies at once. Throws the domain error
 * the API has always answered with (401 / 403 / 423 / 404 / 400); returns the signed-in user-role record.
 */
export async function authenticate(request: NextRequest, requiredPermission?: string | string[]): Promise<any> {
  const payload = await readSession(request);
  if (!payload) throw new customError.UnauthenticatedError(CONSTANT.AUTH_FAILED);

  const accessUser: any = await userRoleRepository.findUserRoleWithUserDetails({ userId: payload.id, isActive: true });
  if (!accessUser) throw new customError.UserLockedError(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  if (!accessUser.userId?.tenantId?.isActive) throw new customError.BadRequestError(CONSTANT.WE_CANNOT_FIND_YOUR_TENANT);
  // Sessions issued before the password was last changed are revoked.
  const changedAt = accessUser.userId?.passwordChangedAt;
  if (changedAt && payload.iat < Math.floor(new Date(changedAt).getTime() / 1000)) {
    throw new customError.UnauthenticatedError(CONSTANT.AUTH_FAILED);
  }

  const required = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
  if (!required.some((perm) => accessUser.access.includes(perm))) throw new customError.ForbiddenError(CONSTANT.NOT_AUTHORIZE);
  return accessUser;
}

/** Role gate used after authenticate(): the user's role must be one of `roles`. */
export async function authorizeRoles(user: any, ...roles: string[]): Promise<void> {
  const userRole: any = await userRoleRepository.userRoleWithRole({ _id: user?._id, isActive: true });
  if (!userRole?.roleId || !roles.includes(userRole?.roleId?.role)) throw new customError.ForbiddenError(CONSTANT.NOT_AUTHORIZE);
}
