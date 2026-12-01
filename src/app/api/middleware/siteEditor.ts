import type { NextRequest } from "next/server";
import CONSTANT from "../utils/const";
import { authenticate, authorizeRoles } from "./auth";

/**
 * Who may change the public website: a signed-in SUPER_ADMIN holding the edit permission. The user and role are read
 * from the database on every call (see authenticate), so removing someone's access takes effect at once.
 */
export async function requireSiteEditor(request: NextRequest): Promise<{ id: string; name: string }> {
  const user = await authenticate(request, CONSTANT.EDIT_ACCESS);
  await authorizeRoles(user, CONSTANT.SUPER_ADMIN_ROLE);
  const u = user.userId ?? {};
  return { id: String(u._id ?? user._id), name: String(u.email ?? u.firstName ?? "admin") };
}
