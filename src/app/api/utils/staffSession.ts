import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/authConfig";
import dbConnect from "@/lib/mongoose";
import * as userRoleRepository from "../repositories/userRoleRepository";
import CONSTANT from "./const";
import { verifySessionToken } from "./jwt";

/** True when the request's session cookie belongs to a signed-in website editor (super admin with edit access). Used for draft previews. */
export async function isSiteEditorFromCookies(): Promise<boolean> {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    const payload = token ? await verifySessionToken(token) : null;
    if (!payload) return false;
    await dbConnect();
    const u: any = await userRoleRepository.findUserRoleWithUserDetails({ userId: payload.id, isActive: true });
    return Boolean(u && u.roleId?.role === CONSTANT.SUPER_ADMIN_ROLE && u.access?.includes(CONSTANT.EDIT_ACCESS));
  } catch {
    return false;
  }
}
