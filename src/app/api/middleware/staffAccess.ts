import type { NextRequest } from "next/server";
import CONSTANT from "../utils/const";
import * as customError from "../utils/customError";
import { authenticate } from "./auth";

/** The old portal's staff roles: who may use the staff screens (users list and the like). */
export const STAFF_ROLES = [
  CONSTANT.SUPER_ADMIN_ROLE,
  CONSTANT.STATE_ADMIN_ROLE,
  CONSTANT.STATE_MEMBER_ROLE,
  CONSTANT.DISTRICT_ADMIN_ROLE,
  CONSTANT.DISTRICT_MEMBER_ROLE,
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** A signed-in staff member and where they work: what every staff service scopes its data by. */
export type StaffViewer = {
  userId: string;
  tenantId: string;
  role: StaffRole;
  access: string[];
  stateId: string | null;
  districtIds: string[];
};

const isStaffRole = (role: unknown): role is StaffRole => (STAFF_ROLES as readonly unknown[]).includes(role);

/**
 * Who may use the staff screens: a signed-in user with one of the staff roles holding `permission`. The role, access
 * list, state and districts are read from the database on every call (see authenticate), never from the token.
 */
export async function requireStaff(request: NextRequest, permission: string): Promise<StaffViewer> {
  const user = await authenticate(request, permission);
  const role: unknown = user.roleId?.role;
  if (!isStaffRole(role)) throw new customError.ForbiddenError(CONSTANT.NOT_AUTHORIZE);
  const districtIds = new Set<string>((user.districtIds ?? []).map(String));
  if (user.districtId) districtIds.add(String(user.districtId));
  return {
    userId: String(user.userId?._id ?? ""),
    tenantId: String(user.userId?.tenantId?.tenantId ?? ""),
    role,
    access: [...(user.access ?? [])].map(String),
    stateId: user.stateId ? String(user.stateId) : null,
    districtIds: [...districtIds],
  };
}
