const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,
    sendSuccessResponse, isAuthFailed} = require("../utils/helperMethods");
const districtService = require("../service/districtService");

const createDistrict = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let districtDetails = await districtService.createDistrict(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      districtDetails,
      CONSTANT.DISTRICT_CREATED,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listDistrict = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let districtDetails = await districtService.listDistrict(req.user,req.query);
    sendSuccessResponse(
      req,
      res,
      districtDetails,
      CONSTANT.DISTRICT_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listPublicDistrict = async (req, res) => {
  try{
  isAuthFailed(res.error)
  let districtDetails = await districtService.listPublicDistrict(req.query)
  sendSuccessResponse(
    req,
    res,
    districtDetails,
    CONSTANT.DISTRICT_LISTED,
    StatusCodes.OK
  )
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
}

const updateDistrict = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter={
      user:req.user,
      body:req.body
    }
    parameter.body._id=req.params.id
    let districtDetails = await districtService.updateDistrict(parameter);
    sendSuccessResponse(
      req,
      res,
      districtDetails,
      CONSTANT.DISTRICT_UPDATED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteDistrict = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter={
      user:req.user,
      id:req.params.id
    }
    let { message, details }  = await districtService.deleteDistrict(parameter);
    sendSuccessResponse(
      req,
      res,
      details,
      message,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const viewDistrict = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter={
      user:req.user,
      id:req.params.id
    }
    let districtDetails = await districtService.viewDistrict(parameter);
    sendSuccessResponse(
      req,
      res,
      districtDetails,
      CONSTANT.DISTRICT_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

module.exports = {
    createDistrict,
    listDistrict,
    listPublicDistrict,
    updateDistrict,
    deleteDistrict,
    viewDistrict
};
