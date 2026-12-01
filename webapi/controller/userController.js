const userService = require("../service/userService");
const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const {
  sendErrorResponse,
  sendSuccessResponse,
  isAuthFailed,
} = require("../utils/helperMethods");

const listUser = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.listUsers(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.USER_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const createUser = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.createUser(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      `${CONSTANT.USER} ${CONSTANT.CREATED_SUCCESSFULLY}`,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const createProfile = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.createProfile(req.files, req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      `${CONSTANT.PROFILE_UPDATED}`,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateUser = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const parameter = {
      accessUser: req.user,
      body: req.body,
      id: req.params.id,
    };
    const response = await userService.updateUser(parameter);
    sendSuccessResponse(
      req,
      res,
      response,
      `${CONSTANT.USER} ${CONSTANT.UPDATED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteUser = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const { message, userDetails } = await userService.deleteUser(req.params, req.user);
    res.status(StatusCodes.OK).json({
      success: true,
      statusCode: StatusCodes.OK,
      message: message,
      resultObject: {
        userDetails: userDetails
      }
    });
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateProfile = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.updateProfile(req.user, req.body);
    sendSuccessResponse(req, res, response, `${CONSTANT.PROFILE_UPDATED}`, StatusCodes.OK);
  } catch (error) {
    if (error._message === "Validation failed") {
      error.message = CONSTANT.PLEASE_PROVIDE_VALID_DOB_18;
    }

    sendErrorResponse(error, req, res);
  }
};

const listMembers = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.listMembers(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      `${CONSTANT.MEMBERS_RETRIEVED}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const showProfile = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.showProfile(req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.PROFILE_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error,req,res)
  }
}

const updatePassword = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const response = await userService.updatePassword(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.PASSWORD_UPDATED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

module.exports = {
  listUser,
  createUser,
  createProfile,
  updateProfile,
  updateUser,
  deleteUser,
  listMembers,
  showProfile,
  updatePassword,
};
