const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const jwt = require("jsonwebtoken");
const { sendErrorResponse,
    sendSuccessResponse, isAuthFailed,createTokenUser,createJWT} = require("../utils/helperMethods");
const accountService = require("../service/accountService.js");

const login = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let userDetails = await accountService.login(req.body);
    const tokenUser = createTokenUser(userDetails);
    const generatedToken = createJWT(tokenUser);
    const user = jwt.verify(generatedToken, process.env.LOGIN_TOKEN_SECRET);
    userDetails.token = generatedToken;
    userDetails.tokenExpiry = user.exp
    sendSuccessResponse(
      req,
      res,
      userDetails,
      CONSTANT.LOGIN_SUCCESS,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const forgotPassword = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter = req.body;
    const result = await accountService.forgotPassword(parameter,req);
    sendSuccessResponse(
        req,
        res,
        result,
        CONSTANT.FORGOT_PASSWORD_RESPONSE,
        StatusCodes.OK
      );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const verifyToken = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter = req.query;
    const result = await accountService.verifyToken(parameter);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.TOKEN_VERIFICATION_MESSAGE,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const resetPassword = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter = req.body;
    const result = await accountService.resetPassword(parameter);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.PASSWORD_CHANGED_SUCCESS,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const resendPassword = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const userDetails = await accountService.resendPassword(req.body,req);
    sendSuccessResponse(
      req,
      res,
      userDetails,
      CONSTANT.FORGOT_PASSWORD_RESPONSE,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const renewToken = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter = req.body;
    const result = await accountService.renewToken(parameter);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.VALID_TOKEN,
      StatusCodes.OK
    )
  } catch (error) {
  sendErrorResponse(error, req, res);
  }
}

const register = async (req,res) => {
  try {
    isAuthFailed(res.error)
    const result = await accountService.register(req.body);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.Registered_SUCCESSFULLY,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error,req, res)
  }
}

module.exports = {
  login,
  forgotPassword, 
  verifyToken,
  resetPassword,
  resendPassword,
  renewToken,
  register
       
};

