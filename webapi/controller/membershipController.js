const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const { sendErrorResponse,sendSuccessResponse, isAuthFailed} = require("../utils/helperMethods");
const membershipService = require("../service/membershipService");

const createMembership = async (req, res) => {
  try {
    isAuthFailed(res.error)
    const memberDetails = { ...req.body };
    let membershipDetails = await membershipService.createMembership(memberDetails,req.user);
    sendSuccessResponse(
      req,
      res,
      membershipDetails,
      CONSTANT.MEMBERSHIP_CREATED,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const memberShipList=async(req,res)=>{
  try{
    isAuthFailed(res.error)
    const response=await membershipService.memberShipList(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_LISTED,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res);
  }
}

const updateMemberShipPaymentStatus  = async(req,res)=>{
  try{
    isAuthFailed(res.error)
    const parameter = {
      body: req.body,
      id: req.params.id,
    };
    const response=await membershipService.updateMemberShipPaymentStatus(parameter);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res);
  }

}
const getPendingPaymentMemberships = async(req,res)=>{
  try{
    isAuthFailed(res.error)
    const parameter = {
      mobileNumber: req.query.mobileNumber,
      // paymentStatus: CONSTANT.PENDING,
    };
    
    const response=await membershipService.getPendingPaymentMemberships(parameter);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res);
  }
}

const getMembershipsCountsByDistrict = async (req, res) => {
  try{
    isAuthFailed(res.error)
    const response = await membershipService.getMembershipCounts(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res)
  }
}

const getMembershipsListWithFilterType = async (req, res) => {
  try{
    isAuthFailed(res.error)
    const response = await membershipService.getMembershipListByType(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res)
  }
}

const updateMembershipStatus = async (req, res) => {
  try{
    isAuthFailed(res.error);
    const parameter = {
      id: req.params.id,
      body:req.body,
      user: req.user
    }    
    const response = await membershipService.updateMembershipStatus(parameter);
    sendSuccessResponse(
      req,
      res,
      response,
      CONSTANT.MEMBERSHIP_STATUS_UPDATED_SUCCESSFULLY,
      StatusCodes.OK
    );
  }catch(error){
    sendErrorResponse(error, req, res)
  }
}

module.exports = {
  createMembership,
  memberShipList,
  updateMemberShipPaymentStatus,
  getPendingPaymentMemberships,
  getMembershipsCountsByDistrict,
  getMembershipsListWithFilterType,
  updateMembershipStatus
};
