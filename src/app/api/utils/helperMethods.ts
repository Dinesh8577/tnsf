/** Small shapes built from a user for the sign-in flow (session token content, sign-in answer, forgot-password mail data). */

const createTokenUser = (user: any) => {
  return {
    email: user.email,
    id: user.id,
    userRoleId: user.userRoleId,
    tenantId: user.tenantId,
  };
};

const userResponseObject = (user: any) => {
  const { _id, email, firstName, lastName, gender, phone, passwordToken } =
    user;
  return { _id, email, firstName, lastName, gender, phone, passwordToken };
};

const createLoginDetails = (userObject: any) => {
  const {
    _id,
    firstName,
    lastName,
    email,
    dateOfBirth,
    phoneNumber,
    contactNumber,
    userRoleId,
    gender,
    tenantId,
  } = userObject;
  return {
    id: _id,
    firstName,
    lastName,
    email,
    dateOfBirth,
    phoneNumber,
    contactNumber,
    userRoleId: userRoleId._id,
    role: userRoleId?.roleId.role,
    status: userRoleId?.isActive,
    gender,
    tenantId: tenantId?.tenantId,
    access: userRoleId?.access,
  };
};

export { createTokenUser, userResponseObject, createLoginDetails };
