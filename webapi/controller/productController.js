const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,sendSuccessResponse,isAuthFailed } = require("../utils/helperMethods");
const productService = require("../service/productService.js");

const createProduct = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let productDetails = await productService.createProduct(req.files,req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      productDetails,
      `${CONSTANT.PRODUCT} ${CONSTANT.CREATED_SUCCESSFULLY}`,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const editProduct = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let productDetails = await productService.editProduct(
      req.params,
      req.files,
      req.body,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      productDetails,
      `${CONSTANT.PRODUCT} ${CONSTANT.UPDATED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteProduct = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let productDetails = await productService.deleteProduct(
      req.params,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      productDetails,
      `${CONSTANT.PRODUCT} ${CONSTANT.DELETED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listProduct =async(req,res)=>{
  try{
    isAuthFailed(res.error);
    let productDetails=await productService.listProduct(
      req.user,
      req.query
    );
    sendSuccessResponse(
      req,
      res,
      productDetails,
      CONSTANT.PRODUCT_LISTED,
      StatusCodes.OK
    );
    }catch(error){
      sendErrorResponse(error,req,res);
    }
  };

const filterProducts = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let productDetails = await productService.filterProducts(
      req.body,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      productDetails,
      `${CONSTANT.PRODUCT} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const createSubscriptionMode = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let productDetails = await productService.createSubscriptionMode(
      req.user,
      req.body
    );
    if(!req.body.id){
      sendSuccessResponse(
        req,
        res,
        productDetails,
        `${CONSTANT.PRODUCT} ${CONSTANT.CREATED_SUCCESSFULLY}`,
        StatusCodes.CREATED
      );
    }else{
      sendSuccessResponse(
        req,
        res,
        productDetails,
        `${CONSTANT.PRODUCT} ${CONSTANT.UPDATED_SUCCESSFULLY}`,
        StatusCodes.OK
      );
    }
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};
  
module.exports = {
  createProduct,
  editProduct,
  deleteProduct,
  listProduct,
  filterProducts,
  createSubscriptionMode
};
