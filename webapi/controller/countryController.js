const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,sendSuccessResponse,isAuthFailed } = require("../utils/helperMethods");
const countryService = require("../service/countryService");

const createCountry = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let countryDetails = await countryService.createCountry(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      countryDetails,
      CONSTANT.COUNTRY_CREATED,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listCountry = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let countryDetails = await countryService.listCountry(req.user,req.query);
    sendSuccessResponse(
      req,
      res,
      countryDetails,
      CONSTANT.COUNTRY_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateCountry = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter={
      user:req.user,
      body:req.body
    }
    parameter.body._id=req.params.id
    let countryDetails = await countryService.updateCountry(parameter);
    sendSuccessResponse(
      req,
      res,
      countryDetails,
      CONSTANT.COUNTRY_UPDATED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteCountry = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const parameter={
      user:req.user,
      id:req.params.id
    }
    let countryDetails = await countryService.deleteCountry(parameter);
    sendSuccessResponse(
      req,
      res,
      countryDetails,
      CONSTANT.COUNTRY_DELETED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

module.exports = {
    createCountry,
    listCountry,
    updateCountry,
    deleteCountry
};
