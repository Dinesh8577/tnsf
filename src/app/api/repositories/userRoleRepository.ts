/* eslint-disable @typescript-eslint/no-explicit-any */
import role from "../models/Role";
import user from "../models/User";
import UserRole from "../models/UserRole";
import tenant from "../models/Tenant";

/** The user-role record with its role, for role checks. */
const userRoleWithRole = async (parameter: any) => {
  return await UserRole.findOne(parameter).populate([{ path: "roleId", model: role }]);
};

/** The user-role record with its role, the user and the user's tenant: what sign-in and every permission check read. */
const findUserRoleWithUserDetails = async (parameter: any) => {
  return await UserRole.findOne(parameter).populate([
    { path: "roleId", model: role },
    {
      path: "userId",
      model: user,
      populate: [{ path: "tenantId", localField: "tenantId", foreignField: "tenantId", model: tenant }],
    },
  ]);
};

export { userRoleWithRole, findUserRoleWithUserDetails };
