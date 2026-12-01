const jwt = require("jsonwebtoken");
const userRepository = require("../repository/userRepository");
const roleRepository = require("../repository/roleRepository");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const userRoleRepository = require("../repository/userRoleRepository");
const { sendMailToClient } = require("../utils/mail");
const { regex } = require("../utils/helperObject");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const {
  createTokenUser,
  userResponseObject,
  createLoginDetails,
  createUserDetails,
  createJWT,
} = require("../utils/helperMethods");
const { createUserSchema } = require("../schemas/userSchema");
const validationMiddleware = require("../middleware/validator");


const login = async (loginParameter) => {
  if (!loginParameter.email || !loginParameter.email.match(regex.mailFormat)) {
    throw new customError.UnprocessibleEntity(
      CONSTANT.PLEASE_PROVIDE_VALID_EMAIL
    );
  }
  const loginUser = await userRepository.findUserWithAllDetails({
    email: loginParameter.email,
    isActive: true,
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
          const role=await userRoleRepository.findUserRoleWithUserDetails({userId:loginUser._id});
          if (role.roleId.role!=CONSTANT.MEMBER_ROLE) {
            if (!loginUser.tenantId || !loginUser.tenantId?.isActive) {
              throw new customError.BadRequestError(CONSTANT.WE_CANNOT_FIND_YOUR_TENANT);
            }
          }
          userToSave.loginFailedCount = 0;
          userToSave.isBlackList = false;
          userToSave.isPasswordUpdated = true;
          await userToSave.save();
          let userDetails = createLoginDetails(loginUser);
          return userDetails;
        } else {
          if (loginUser.loginFailedCount < process.env.BLOCK_LIST_COUNT) {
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

const forgotPassword = async (parameter, req, method) => {
  if (!parameter.email) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PAYLOAD);
  }
  let user = await userRepository.findOne({ ...parameter, isActive: true });
  if (!user) {
    throw new customError.BadRequestError(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  }
  if (method == "resendPassword" && user.isPasswordUpdated) {
    throw new customError.BadRequestError(CONSTANT.PASSWORD_ALREADY_UPDATED);
  }
  const tokenPayload = createTokenUser(user);
  const token = jwt.sign(
    tokenPayload,
    process.env.RESET_PASSWORD_TOKEN_SIGNATURE,
    {
      expiresIn: process.env.RESET_PASSWORD_TOKEN_EXPIRATION,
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

const verifyToken = async (parameter) => {
  const { token } = parameter;
  if (!token) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PAYLOAD);
  }
  let payload;
  try {
    payload = jwt.verify(token, process.env.RESET_PASSWORD_TOKEN_SIGNATURE);
  } catch {
    throw new customError.UnauthenticatedError(
      CONSTANT.PASSWORD_RESET_LINK_INVALID
    );
  }
  const user = await userRepository.findOne({
    _id: payload.id,
    email: payload.email,
    isActive: true,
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

const resetPassword = async (parameter) => {
  const { token, newPassword } = parameter;
  let user = await verifyToken({ token });
  user.password = newPassword;
  user.passwordToken = "";
  user.isPasswordUpdated = true;
  user.updatedBy = user._id;
  user.updatedAt = Date.now();
  await user.save();
  return userResponseObject(user);
};

const resendPassword = async (parameter, req) => {
  if (!parameter.email.match(regex.mailFormat)) {
    throw new customError.UnprocessibleEntity(
      CONSTANT.PLEASE_PROVIDE_VALID_EMAIL
    );
  }
  return forgotPassword(parameter, req, "resendPassword");
};

const renewToken=async(parameter)=>{
  const {token}=parameter;
  if(!token){
    throw new customError.NotFoundError(CONSTANT.TOKEN_NOT_FOUND);
  }
  let user=jwt.verify(token, process.env.LOGIN_TOKEN_SECRET);
  const accessUser = await userRepository.findUserWithAllDetails({
    _id: new ObjectId(user.id),
    email:user.email,
    isActive: true,
  });
  if (!accessUser) {
    throw new customError.NotFoundError(CONSTANT.USER_NOT_FOUND);
  }
  let userDetails=createLoginDetails(accessUser)
  const tokenUser=createTokenUser(userDetails);
  const generatedToken=createJWT(tokenUser);
  const renewedUser = jwt.verify(generatedToken, process.env.LOGIN_TOKEN_SECRET);
  userDetails.token=generatedToken;
  userDetails.tokenExpiry = renewedUser.exp;
  if(!accessUser){
      throw new customError.NotFoundError(CONSTANT.USER_NOT_FOUND);
  }
  return userDetails;
}

const register = async (userDetails) => {
 const {roleName} = userDetails
 if(roleName === ""){
  throw new customError.BadRequestError(CONSTANT.INVALID_ROLE_NAME);
 }
 const roleData =  await roleRepository.findOne({roleName : roleName});
 if(!roleData){
  throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
 }
 if(roleData.role != CONSTANT.MEMBER_ROLE){
  throw new customError.BadRequestError(CONSTANT.ONLY_MEMBER_CAN_REGISTER)
 }
 let  {
 firstName,
 lastName,
 gender,
 email,
 phoneNumber,
 contactNumber,
 dateOfBirth,
 password,
 streetAddress,
 city,
 state,
 postalCode
 } = userDetails
 const body = {
  firstName,
  lastName,
  gender,
  email,
  dateOfBirth,
  password,
  streetAddress,
  roleId : roleData._id.toString(),
  city,
  state,
  postalCode,
  phoneNumber,
  contactNumber
 }
 const error = validationMiddleware(createUserSchema, body);
 if (error) {
   throw new customError.BadRequestError(error);
 }
 const userData = createUserDetails(body);
 const user = await userRepository.createUserWithAll(userData);
 sendMailToClient(
  user.email,
  CONSTANT.WELCOME_EMAIL_SUBJECT,
  CONSTANT.WELCOME_TEMPLATE_FILE_NAME,
  { userName: user.firstName}
);
 return user
}

const createThulirForm = async (userDetails) => {
  const {roleName} = userDetails
  if(roleName === ""){
   throw new customError.BadRequestError(CONSTANT.INVALID_ROLE_NAME);
  }
  const roleData =  await roleRepository.findOne({roleName : roleName});
  if(!roleData){
   throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
  }
  if(roleData.role != CONSTANT.MEMBER_ROLE){
   throw new customError.BadRequestError(CONSTANT.ONLY_MEMBER_CAN_REGISTER)
  }
  let  {
  firstName,
  lastName,
  gender,
  email,
  phoneNumber,
  contactNumber,
  dateOfBirth,
  password,
  streetAddress,
  city,
  state,
  postalCode
  } = userDetails
  const body = {
   firstName,
   lastName,
   gender,
   email,
   dateOfBirth,
   password,
   streetAddress,
   roleId : roleData._id.toString(),
   city,
   state,
   postalCode,
   phoneNumber,
   contactNumber
  }
  const error = validationMiddleware(createUserSchema, body);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const userData = createUserDetails(body);
  const user = await userRepository.createUserWithAll(userData);
  sendMailToClient(
   user.email,
   CONSTANT.WELCOME_EMAIL_SUBJECT,
   CONSTANT.WELCOME_TEMPLATE_FILE_NAME,
   { userName: user.firstName}
 );
  return user
 }

module.exports = {
  login,
  forgotPassword,
  verifyToken,
  resetPassword,
  resendPassword,
  renewToken,
  register,
  createThulirForm
};
