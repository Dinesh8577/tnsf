const jwt = require("jsonwebtoken");
const customError = require("../config/errors");
const CONSTANT = require("../utils/const");
const userRoleRepository = require("../repository/userRoleRepository");

const defaultAuthentication = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new customError.UnauthenticatedError(CONSTANT.AUTH_FAILED);
    }
    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.DEFAULT_AUTHENTICATION_TOKEN_SIGNATURE);
    next();
  } catch (error) {
    res.error = error;
    next();
  }
};

const authenticateUser = (requiredPermission) => {
  return async (req, res, next) => {
    try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new customError.UnauthenticatedError(CONSTANT.AUTH_FAILED);
    }
    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, process.env.LOGIN_TOKEN_SECRET);
    const accessUser = await userRoleRepository.findUserRoleWithUserDetails({
      userId: payload.id,
      isActive: true,
    });
    if (!accessUser) {
      throw new customError.UserLockedError(CONSTANT.USER_NOT_FOUND_OR_INVALID);
    }
    if (accessUser?.stateId && !accessUser.stateId.isActive) {
      throw new customError.NotFoundError(CONSTANT.STATE_NOT_FOUND);
    }
    if (accessUser?.districtId && !accessUser.districtId.isActive) {
      throw new customError.NotFoundError(CONSTANT.DISTRICT_NOT_FOUND);
    }
    if (accessUser.roleId.role !== CONSTANT.MEMBER_ROLE) {
      if (
        !accessUser.userId.tenantId ||
        !accessUser?.userId?.tenantId?.isActive
      ) {
        throw new customError.BadRequestError(
          CONSTANT.WE_CANNOT_FIND_YOUR_TENANT
        );
      }
    }

     const requiredPermissions = Array.isArray(requiredPermission)
      ? requiredPermission
      : [requiredPermission];
    
    const hasPermission = requiredPermissions.some((perm) =>
      accessUser.access.includes(perm)
    );
    
    if (!hasPermission) {
      throw new customError.ForbiddenError(CONSTANT.NOT_AUTHORIZE);
    }

    req.user = accessUser;
    next();
    } catch (error) {
    res.error = error;
    next();
    }
   };
};

const authorizeUser = (...roles) => {
  return async (req, res, next) => {
    try {
      if (res.error) {
        next();
        return;
      }
      const userRole = await userRoleRepository.userRoleWithRole({
        _id: req.user?._id,
        isActive: true,
      });    
      if (!userRole?.roleId || !roles.includes(userRole?.roleId?.role)) {
        throw new customError.ForbiddenError(CONSTANT.NOT_AUTHORIZE);
      }
      next();
      return;
    } catch (error) {
      res.error = error;
      next();
      return;
    }
  };
};

module.exports = { defaultAuthentication, authenticateUser, authorizeUser};
