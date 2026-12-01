/* eslint-disable @typescript-eslint/no-explicit-any */
import Tenant from "../models/Tenant";
import Role from "../models/Role";
import User from "../models/User";
import UserRole from "../models/UserRole";
import CONSTANT from "../utils/const";

/**
 * First-run data: the tenant, the super administrator role and the default super administrator account. Each collection
 * is only filled while it is empty, so running this again is safe. Used by `npm run seed`. More editors can be added
 * with `npm run create:admin`.
 */
export async function seedDefaults(): Promise<string[]> {
  const done: string[] = [];
  const empty = async (model: any) => (await model.collection.countDocuments()) === 0;

  if (await empty(Tenant)) { await Tenant.create(CONSTANT.TENANT_DATA); done.push("tenant"); }
  if (await empty(Role)) { await Role.create(CONSTANT.SUPER_ADMIN_ROLE_DATA); done.push("roles"); }
  if (await empty(User)) { await User.create(CONSTANT.SUPER_ADMIN_USER_DATA); done.push("users"); }
  if (await empty(UserRole)) { await UserRole.create(CONSTANT.SUPER_ADMIN_USER_ROLE_DATA); done.push("userRole"); }
  return done;
}
