const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,sendSuccessResponse,isAuthFailed } = require("../utils/helperMethods");
const stateService = require("../service/stateService");

const createState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let stateDetails = await stateService.createState(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      stateDetails,
      `${CONSTANT.STATE} ${CONSTANT.CREATED_SUCCESSFULLY}`,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let stateDetails = await stateService.getState(req.params, req.user);
    sendSuccessResponse(
      req,
      res,
      stateDetails,
      `${CONSTANT.STATE} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const editState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let stateDetails = await stateService.editState(
      req.params,
      req.body,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      stateDetails,
      `${CONSTANT.STATE} ${CONSTANT.UPDATE_SUCCESS}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let stateDetails = await stateService.deleteState(req.params, req.user);
    sendSuccessResponse(
      req,
      res,
      stateDetails,
      `${CONSTANT.STATE} ${CONSTANT.DELETE_SUCCESS}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let stateDetails = await stateService.listState(req.query,req.user);
    sendSuccessResponse(
      req,
      res,
      stateDetails,
      `${CONSTANT.STATE}s ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

module.exports = {
  createState,
  getState,
  editState,
  deleteState,
  listState
};
