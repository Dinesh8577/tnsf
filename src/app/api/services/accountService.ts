import { sendMailToClient } from "./emailService";
import { regex } from "../utils/helperObject";
import { createTokenUser, userResponseObject, createLoginDetails } from "../utils/helperMethods";
import jwt from "jsonwebtoken";
import * as userRepository from "../repositories/userRepository";
import * as customError from "../utils/customError";
import CONSTANT from "../utils/const";










const login = async (loginParameter: any) => {
  if (!loginParameter.email || !loginParameter.email.match(regex.mailFormat)) {
    throw new customError.UnprocessibleEntity(
      CONSTANT.PLEASE_PROVIDE_VALID_EMAIL
    );
  }
  // Staff only: website customers live in the same collection but sign in through the shop.
  const loginUser = await userRepository.findUserWithAllDetails({
    email: loginParameter.email,
    isActive: true,
    isCustomer: { $ne: true },
  });
  if (loginUser) {
    const userToSave=await userRepository.findOne({_id:loginUser._id})
    if (new Date(loginUser.updatedAt.getTime() + 300000) < new Date(Date.now())) {
      userToSave.loginFailedCount = 0;
    }
    if (loginUser.blackListExpiry < Date.now()) {
      if (loginUser.isBlackList) {
        userToSave.loginFailedCount = 0;
      }
      if (loginUser.isActive) {
        const isPasswordMatch = await userToSave.comparePassword(
          loginParameter.password
        );
        if (isPasswordMatch) {
          if (!loginUser.tenantId?.isActive) {
            throw new customError.BadRequestError(CONSTANT.WE_CANNOT_FIND_YOUR_TENANT);
          }
          userToSave.loginFailedCount = 0;
          userToSave.isBlackList = false;
          userToSave.isPasswordUpdated = true;
          await userToSave.save();
          let userDetails = createLoginDetails(loginUser);
          return userDetails;
        } else {
          if (loginUser.loginFailedCount < Number(process.env.BLOCK_LIST_COUNT)) {
            userToSave.loginFailedCount += 1;
            userToSave.updatedAt = Date.now();
            if (loginUser.loginFailedCount == process.env.BLOCK_LIST_COUNT) {
              userToSave.isBlackList = true;
              userToSave.blackListExpiry = Date.now() + 60000;
            }
            await userToSave.save();
            if (loginUser.loginFailedCount != process.env.BLOCK_LIST_COUNT) {
              throw new customError.UnauthenticatedError(
                CONSTANT.INVALID_CREDENTIAL
              );
            }
            throw new customError.UserLockedError(CONSTANT.BLACKLISTED);
          } else {
            userToSave.isBlackList = true;
            userToSave.blackListExpiry = Date.now() + 60000;
            await userToSave.save();
            throw new customError.UnauthenticatedError(
              CONSTANT.INVALID_CREDENTIAL
            );
          }
        }
      }
      throw new customError.UnauthenticatedError(CONSTANT.INVALID_CREDENTIAL);
    }
    throw new customError.UserLockedError(CONSTANT.BLACKLISTED);
  }
  throw new customError.UnauthenticatedError(CONSTANT.INVALID_CREDENTIAL);
};

const forgotPassword = async (parameter: any, req: any, method?: string) => {
  // A plain string only: an object such as { $ne: null } would otherwise become a database operator.
  if (!parameter.email || typeof parameter.email !== "string") {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PAYLOAD);
  }
  let user = await userRepository.findOne({ email: parameter.email, isActive: true, isCustomer: { $ne: true } });
  if (!user) {
    throw new customError.BadRequestError(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  }
  if (method == "resendPassword" && user.isPasswordUpdated) {
    throw new customError.BadRequestError(CONSTANT.PASSWORD_ALREADY_UPDATED);
  }
  const tokenPayload = createTokenUser(user);
  const token = jwt.sign(
    tokenPayload,
    process.env.RESET_PASSWORD_TOKEN_SIGNATURE as string,
    {
      expiresIn: process.env.RESET_PASSWORD_TOKEN_EXPIRATION as any,
    }
  );
  user.passwordToken = token;
  user.isPasswordUpdated = false;
  user.updatedBy = user._id;
  user.updatedAt = Date.now();
  await user.save();
  const link = `${req.headers.origin ?? CONSTANT.LOCAL_DOMAIN}${
    CONSTANT.PASSWORD_SETUP_ROUTE
  }${token}`;
  sendMailToClient(
    user.email,
    CONSTANT.FORGOT_PASSWORD_SUBJECT,
    CONSTANT.FORGOT_PASSWORD_HTML_TEMPLATE,
    { userName: user.firstName, resetLink: link, minutes: 30 }
  );
  return user;
};

const verifyToken = async (parameter: any) => {
  const { token } = parameter;
  if (!token) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PAYLOAD);
  }
  let payload: any;
  try {
    payload = jwt.verify(token, process.env.RESET_PASSWORD_TOKEN_SIGNATURE as string);
  } catch {
    throw new customError.UnauthenticatedError(
      CONSTANT.PASSWORD_RESET_LINK_INVALID
    );
  }
  const user = await userRepository.findOne({
    _id: payload.id,
    email: payload.email,
    isActive: true,
    isCustomer: { $ne: true },
  });
  if (!user) {
    throw new customError.BadRequestError(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  }
  if (user.passwordToken != token) {
    throw new customError.UnauthenticatedError(
      CONSTANT.PASSWORD_RESET_LINK_INVALID
    );
  }
  return user;
};

const resetPassword = async (parameter: any) => {
  const { token, newPassword } = parameter;
  let user = await verifyToken({ token });
  user.password = newPassword;
  user.passwordChangedAt = new Date(); // revokes sessions issued before this moment
  user.passwordToken = "";
  user.isPasswordUpdated = true;
  user.updatedBy = user._id;
  user.updatedAt = Date.now();
  await user.save();
  return userResponseObject(user);
};

/** Re-reads the signed-in user and returns fresh login details; the route then issues a new session cookie. */
export { login, forgotPassword, verifyToken, resetPassword };