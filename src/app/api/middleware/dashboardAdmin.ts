import type { NextRequest } from "next/server";
import CONSTANT from "../utils/const";
import { authenticate, authorizeRoles } from "./auth";

/** Who is looking at the dashboard: the data is limited to their tenant. */
export type DashboardViewer = { userId: string; tenantId: string };

/**
 * Who may use the admin dashboard: a signed-in SUPER_ADMIN holding `permission` (view to read, edit to change a
 * member's status). Read from the database on every call (see authenticate).
 */
export async function requireDashboardAdmin(request: NextRequest, permission: string): Promise<DashboardViewer> {
  const user = await authenticate(request, permission);
  await authorizeRoles(user, CONSTANT.SUPER_ADMIN_ROLE);
  return { userId: String(user.userId?._id ?? user._id), tenantId: String(user.userId?.tenantId?.tenantId ?? "") };
}
