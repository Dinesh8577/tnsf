const thulirService = require("../service/thulirSFormService");
const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const {
  sendErrorResponse,
  sendSuccessResponse,
  isAuthFailed,
} = require("../utils/helperMethods");

const createThulirForm = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const result = await thulirService.createThulirForm(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      result,
      `${CONSTANT.THULIR_FORM} ${CONSTANT.CREATED_SUCCESSFULLY}`,
      StatusCodes.CREATED,
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateThulirFormPaymentStatus = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const parameter = {
      body: req.body,
      _id: req.params.id,
    };
    const result = await thulirService.updateThulirFormPaymentStatus(parameter);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.THULIR_FORM_PAYMENT_STATUS_UPDATED_SUCCESSFULLY,
      StatusCodes.OK,
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getThulirMembersList = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const result = await thulirService.getThulirMembersList(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.THULIR_MEMBERS_lISTED_SUCCESSFULLY,
      StatusCodes.OK,
    );
  } catch (error) {
    sendErrorResponse(error, res, res);
  }
};

const getPendingPaymentThulirMember = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const parameter = {
      email: req.query.email,
      // paymentStatus: CONSTANT.PENDING,
    };
    const result = await thulirService.getPendingPaymentThulirMember(parameter);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.THULIR_MEMBERS_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK,
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getThulirMembersCountByStatus = async (req, res) => {

  try{
    isAuthFailed(res.error)
    const result = await thulirService.getThulirMembersCountByStatus(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.THULIR_MEMBERS_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    )
  } catch(error){
    sendErrorResponse(error, req, res);
  }
}
const getThulirMembersDetailsByStatus = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const result = await thulirService.getThulirMembersDetailsByStatus(
      req.body,
      req.user,
    );
    sendSuccessResponse(
      req,
      res,
      result,
      CONSTANT.THULIR_MEMBERS_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK,
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
}

const UpdateThulirMemberStatus = async (req, res) => {
  try{
   isAuthFailed(res.error)
   const result = await thulirService.updateThulirMemberStatus(req.body,req.user)
   sendSuccessResponse(
    req,
    res,
    result,
    CONSTANT.THULIR_MEMBER_STATUS_UPDATED,
    StatusCodes.OK
   )
  }catch (error) {
    sendErrorResponse(error, req, res);
  }
}
module.exports = {
  createThulirForm,
  updateThulirFormPaymentStatus,
  getThulirMembersList,
  getPendingPaymentThulirMember,
  getThulirMembersCountByStatus,
  getThulirMembersDetailsByStatus,
  UpdateThulirMemberStatus
};
