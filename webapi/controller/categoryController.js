const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,
  sendSuccessResponse, isAuthFailed } = require("../utils/helperMethods");
const categoryService = require("../service/categoryService");


const createCategory = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let categoryDetails = await categoryService.createCategory(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      categoryDetails,
      CONSTANT.CATEGORY_CREATED,
      StatusCodes.CREATED
    );
  } catch (error) {
    if(error._message=="category validation failed"){
      error.message = CONSTANT.CATEGORY_ALREADY_EXISTS;
    }    
    sendErrorResponse(error, req, res);
  }
};

const viewCategory = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let categoryDetails = await categoryService.viewCategory(req.query, req.user);
    sendSuccessResponse(
      req,
      res,
      categoryDetails,
      CONSTANT.CATEGORY_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateCategory = async (req, res) => {
  try {
    isAuthFailed(res.error)
    
    req.body._id = req.query.id
    let categoryDetails = await categoryService.updateCategory(req.query, req.user, req.body);
    sendSuccessResponse(
      req,
      res,
      categoryDetails,
      CONSTANT.CATEGORY_UPDATED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteCategory = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let categoryDetails = await categoryService.deleteCategory(req.query, req.user);
    sendSuccessResponse(
      req,
      res,
      categoryDetails,
      CONSTANT.CATEGORY_DELETED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listCategory = async (req, res) => {
  try {
    isAuthFailed(res.error)
    let categoryDetails = await categoryService.listCategory(req.user, req.query);
    sendSuccessResponse(
      req,
      res,
      categoryDetails,
      CONSTANT.CATEGORY_LISTED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

module.exports = {
  createCategory, 
  viewCategory, 
  updateCategory, 
  deleteCategory,
  listCategory
};
