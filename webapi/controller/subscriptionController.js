const { StatusCodes } = require("http-status-codes");
const CONSTANT = require("../utils/const");
const {
  sendErrorResponse,
  sendSuccessResponse,
  isAuthFailed,
} = require("../utils/helperMethods");
const customError = require("../config/errors/index");

const subscriptionService = require("../service/subscriptionService");

const createSubscription = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails = await subscriptionService.createSubscription(
      req.body,
      req.user,
      "create"
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_CREATED,
      StatusCodes.CREATED
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscription = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails = await subscriptionService.getSubscription(
      req.params,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      `${CONSTANT.SUBSCRIPTION} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const updateSubscription = async (req, res) => {
  try {
    isAuthFailed(res.error);
    const parameter = {
      user: req.user,
      body: req.body,
    };
    let subscriptionDetails = await subscriptionService.updateSubscription(
      parameter,
      req.params.id
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_UPDATED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const deleteSubscription = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails = await subscriptionService.deleteSubscription(
      req.user,
      req.params.id
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_DELETED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listSubscription = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionList = await subscriptionService.listSubscription(
      req.body,
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionList,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const modifySubscriptionStatus = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails =
      await subscriptionService.modifySubscriptionStatus(req.body, req.user);
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_STATUS_UPDATED_SUCCESSFULLY,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscriptionStatusCount = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails = await subscriptionService.getSubscriptionStatus(
      { ...req.body, count: true },
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails = await subscriptionService.getSubscriptionStatus(
      { ...req.body, count: false },
      req.user
    );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscriptionStatusCountByState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails =
      await subscriptionService.getSubscriptionStatusByState(
        { ...req.body, count: true },
        req.user
      );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscriptionStatusByState = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionDetails =
      await subscriptionService.getSubscriptionStatusByState(
        { ...req.body, count: false },
        req.user
      );
    sendSuccessResponse(
      req,
      res,
      subscriptionDetails,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const listExpiringSubscriptionCountByNextSixMonths = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionCountForNextSixMonths =
      await subscriptionService.listExpiringSubscriptionCountByNextSixMonths(
        req.body,
        req.user
      );
    sendSuccessResponse(
      req,
      res,
      subscriptionCountForNextSixMonths,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};
const listExpiringSubscriptionDetailsByNextSixMonths = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionCountForNextSixMonths =
      await subscriptionService.listExpiringSubscriptionDetailsByNextSixMonths(
        req.body,
        req.user
      );
    sendSuccessResponse(
      req,
      res,
      subscriptionCountForNextSixMonths,
      CONSTANT.SUBSCRIPTION_RETRIEVED,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const activeSubscriptionCount = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionActiveDetails =
      await subscriptionService.activeSubscription(req.body , req.user);
    sendSuccessResponse(
      req,
      res,
      subscriptionActiveDetails,
      CONSTANT.RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const upcomingSubscriptionCount = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionUpcomingDetails =
      await subscriptionService.upcomingSubscription(req.body , req.user);
    sendSuccessResponse(
      req,
      res,
      subscriptionUpcomingDetails,
      CONSTANT.RETRIEVED_SUCCESSFULLY,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const bulkSubscribe = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionUpcomingDetails = await subscriptionService.bulkSubscribe(
      req.body.bulkData,
      req.user
    );
    if(subscriptionUpcomingDetails.length == req.body.bulkData.length) {
      res.errorPayload = subscriptionUpcomingDetails;
      throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
    }
    else if (subscriptionUpcomingDetails.length > 0) {
      res.errorPayload = subscriptionUpcomingDetails;
      throw new customError.MultiStatusError(CONSTANT.SOME_SUBSCRIPTION_FAILED);
    } 
    else {
      sendSuccessResponse(
        req,
        res,
        subscriptionUpcomingDetails,
        `${CONSTANT.SUBSCRIPTION}s ${CONSTANT.CREATED_SUCCESSFULLY}`,
        StatusCodes.CREATED
      );
    }
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const subscriptionCountsByDistricts = async (req, res) => {
  try {
    isAuthFailed(res.error);
    let subscriptionUpcomingDetails =
      await subscriptionService.subscriptionCountsByDistricts(
        req.body,
        req.user
      );
    sendSuccessResponse(
      req,
      res,
      subscriptionUpcomingDetails,
      `${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK
    );
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
};

const getSubscriptionUserCountsByTopic = async (req, res) => {
  try{
    isAuthFailed(res.error);
    let subscriptionUsersCount = await subscriptionService.getSubscriptionUserCountsByTopic(req.body,req.user);
    sendSuccessResponse(
      req,
      res,
      subscriptionUsersCount,
      `${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`,
      StatusCodes.OK      
    )
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
}

const updateComplaint = async (req, res) => {
  try{
    isAuthFailed(res.error);
    let updateSubscriptionComplain = await subscriptionService.updateSubscriptionComplain(req.body,req.user);
    let msg;
    if(req.body.complaintStatus && req.body.complaintStatus == CONSTANT.RAISED){
      msg = CONSTANT.COMPLAIN_RAISED_SUCCESSFULLY;
    }else if(req.body.complaintStatus && req.body.complaintStatus == CONSTANT.RESOLVED){
      msg = CONSTANT.COMPLAIN_RESOLVED_SUCCESSFULLY ;
    }
    sendSuccessResponse(
      req,
      res,
      updateSubscriptionComplain,
      msg,
      StatusCodes.OK
    )
  }catch(error){
    sendErrorResponse(error,req,res);
  }
}

const subscriptionWebhook = async (req, res) => {
  try{
    let webhookResponse = await subscriptionService.subscriptionWebhook(req.body);
    sendSuccessResponse(
      req,
      res,
      webhookResponse,
      CONSTANT.SUBSCRIPTION_CREATED,
      StatusCodes.OK
    )
  } catch (error) {
    sendErrorResponse(error, req, res);
  }
  
  
}

module.exports = {
  createSubscription,
  getSubscription,
  updateSubscription,
  deleteSubscription,
  listSubscription,
  modifySubscriptionStatus,
  getSubscriptionStatusCount,
  getSubscriptionStatus,
  getSubscriptionStatusCountByState,
  getSubscriptionStatusByState,
  listExpiringSubscriptionCountByNextSixMonths,
  listExpiringSubscriptionDetailsByNextSixMonths,
  upcomingSubscriptionCount,
  activeSubscriptionCount,
  bulkSubscribe,
  subscriptionCountsByDistricts,
  getSubscriptionUserCountsByTopic,
  updateComplaint,
  subscriptionWebhook
};
