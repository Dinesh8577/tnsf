const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const validationMiddleware = require("../middleware/validator");
const {
  createSubscriptionSchema,
  subscriptionStatusSchema,
} = require("../schemas/subscriptionSchema");
const subscriptionRepository = require("../repository/subscriptionRepository");
const subscriberRepository = require("../repository/subscriberRepository");
const districtRepository = require("../repository/districtRepository");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const stateRepository = require("../repository/stateRepository");
const productRepository = require("../repository/productRepository");
const {
  createSubscriptionDetails,
  validateDistricts,
  validateState,
  formatWooOrder
} = require("../utils/helperMethods");
const { generateUniqueCode } = require("../utils/helperObject");

const SUBSCRIPTION_STATUS = {
  NEW: "New",
  ON_HOLD: "OnHold",
  APPROVED: "Approved",
};

const VALID_STATUS_TRANSITIONS = {
  [SUBSCRIPTION_STATUS.NEW]: [
    SUBSCRIPTION_STATUS.ON_HOLD,
    SUBSCRIPTION_STATUS.APPROVED,
  ],
  [SUBSCRIPTION_STATUS.ON_HOLD]: [SUBSCRIPTION_STATUS.APPROVED],
  [SUBSCRIPTION_STATUS.APPROVED]: [],
};

const validateStatus = (status) => {
  const validStatuses = Object.values(SUBSCRIPTION_STATUS);
  if (!validStatuses.includes(status)) {
    throw new customError.BadRequestError(
      `Invalid status: "${status}". Status must be one of: ${validStatuses.join(
        ", "
      )}`
    );
  }
  return true;
};

const validateStatusTransition = (currentStatus, newStatus) => {

  validateStatus(newStatus);
  
  if (Array.isArray(currentStatus) && currentStatus.some((item) => !VALID_STATUS_TRANSITIONS[item])) {
    throw new customError.BadRequestError(
      `Invalid current status: ${currentStatus}`
    );
  }

  const validTransitions = currentStatus.flatMap((status) => VALID_STATUS_TRANSITIONS[status] || []);
  
  if (!validTransitions.includes(newStatus)) {
    throw new customError.BadRequestError(
      `Cannot change subscription status from ${currentStatus.join(",")} to ${newStatus}`
    );
  }

  return true;
};

const createSubscription = async (createParameter, user, type) => {
  const product = await productRepository.productWithAllDetails({
    _id: createParameter.productId,
    isActive: true,
  });
  if (!product) {
    throw new customError.BadRequestError(CONSTANT.PRODUCT_NOT_FOUND);
  }
  if (product.categoryId?.categoryName == CONSTANT.BOOK) {
    throw new customError.BadRequestError(CONSTANT.CANT_SUBSCRIBE_BOOK);
  }
  let test = false;
  if (product.categoryId?.categoryName == "TEST") {
    test = true;
  }
  createParameter.test = test;
  const error = validationMiddleware(createSubscriptionSchema, createParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const district = await districtRepository.findOne({
    _id: createParameter.districtId,
  });
  await validateDistricts(createParameter.districtId,user)
  const districtCode = district.districtCode;
  if(type == "create"){  
    const subUniqueId = await generateUniqueCode(
      createParameter.districtId,
      districtCode
    );
    createParameter.subUniqueId = subUniqueId;
  } 
      
  const createData = createSubscriptionDetails(
    createParameter,
    user,
    district.stateId.toString(),
    product.categoryId
  );

  if (type == "create") {
    const subscription = await subscriptionRepository.createSubscriptionWithAll(
      createData
    );
    return subscription;
  } else {
    return createData;
  }
};

const getSubscription = async ({ id }) => {
  const subscription = await subscriptionRepository.subscriptionWithAllData({
    _id: id,
  });
  if (!subscription) {
    throw new customError.NotFoundError(CONSTANT.RECORD_NOT_FOUND);
  }
  return subscription;
};

const updateSubscription = async (payload, params) => {
  const data = await createSubscription(payload.body, payload.user, "update");
  data.subscriptionData._id = params;
  data.subscriberData.subscriptionId = params;
  let result;
    const subscription = await subscriptionRepository.findOne({ _id: params });
    if (!subscription) throw new Error("Subscription not found");
    const subscriberData = await subscriberRepository.findOne({
      subscriptionId: params,
    });
    if (!subscriberData) throw new Error(CONSTANT.WE_CANNOT_FIND_YOUR_SUBSCRIPTION);
    if (subscription.subscriptionStatus === "Approved") {
      const result = await subscriberRepository.findOneAndUpdate({
        _id: subscriberData._id,
        phoneNumber: data.subscriberData.phoneNumber,
        email: data.subscriberData.email,
        address: data.subscriberData.address,
        city: data.subscriberData.city,
        state: data.subscriberData.state,
        postalCode: data.subscriberData.postalCode,
      });
      await subscriptionRepository.findOneAndUpdateWithCheck({
         parameter:{
           discountPercentage: data?.subscriptionData?.discountPercentage,
           totalPrice: data?.subscriptionData?.totalPrice
          },
          query: { _id: params }
        });
      if (!result) throw new Error("Failed to update subscriber data");
      return result;
    } else {
      if (!data.subscriptionData?.testType) {
        await subscriptionRepository.findOneAndUpdateWithCheck({
         parameter:{
            ...data.subscriptionData,
            $unset: { testType: "" },
          },
          query: { _id: params }

        });
      } else {
        await subscriptionRepository.findOneAndUpdateWithCheck({
         parameter: data.subscriptionData,
         query: { _id: params }
        }
          );
        }
        result = await subscriberRepository.findOneAndUpdate({
          _id: subscriberData._id,
          ...data.subscriberData,
        });
      }
  return result;
};



const deleteSubscription = async (user, params) => {
  const subscription = await subscriptionRepository.findOne({
    _id: params,
    isActive: true,
  });

  if (!subscription) {
    throw new customError.ForbiddenError(
      `${CONSTANT.WE_CANNOT_FIND_YOUR_SUBSCRIPTION}`
    );
  }
     await validateDistricts(subscription.districtId, user);
  const deleteParameter = {
    _id: params,
    isActive: false,
    updatedBy: user?.userId?._id,
    updatedAt: new Date(),
  };
  const deleteData = await subscriptionRepository.findOneAndUpdate(
    deleteParameter
  );
  return deleteData._id;
};

const listSubscription = async (params, user) => {
  const { page, limit, isLabelled } = params;
  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_INPUT);
  }

  const pageNo = Number(page) || 1;
  const pageLimit = Number(limit) || 1;

  const skip = (pageNo - 1) * pageLimit;
  let subscriptionList = await subscriptionRepository.findSubscriptionAll(
    params,
    user
  );

  let listFinal = isLabelled
    ? subscriptionList
    : subscriptionList.slice(skip, skip + pageLimit);
  let result = {
    subscriptionList: listFinal,
    subscriptionCount: subscriptionList.length,
  };
  return result;
};

const modifySubscriptionStatus = async (parameter, user) => {
  const error = validationMiddleware(subscriptionStatusSchema, parameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }

  try {
    validateStatus(parameter.subscriptionStatus);
  } catch (error) {
    throw new customError.BadRequestError(error.message);
  }
  
  const subscriptions = await subscriptionRepository.find({
    _id: { $in: parameter?.subscriptionId },
    isActive: true,
  });

  if (!subscriptions || subscriptions.length === 0) {
    throw new customError.ForbiddenError(
      `${CONSTANT.WE_CANNOT_FIND_YOUR_SUBSCRIPTION}`
    );
  }

  const subscriptionDistrict = subscriptions.map (subscription => subscription.districtId);
  
  await validateDistricts(subscriptionDistrict, user);

  try {
    validateStatusTransition(
      subscriptions.map (subscription => subscription.subscriptionStatus),
      parameter.subscriptionStatus
    );
  } catch (error) {
    throw new customError.BadRequestError(error.message);
  }

  let statusRemark = "";

  if (parameter.subscriptionStatus === "OnHold") {
    statusRemark = parameter.remarks;
  }
  const subscriptionIds  = parameter.subscriptionId.map((id) => new ObjectId(id));

  const updateSubscriptionDetails = await subscriptionRepository.updateMany(
    {
      subscriptionIds,
      subscriptionStatus: parameter?.subscriptionStatus,
      remarks: statusRemark,
    }
  );
  if (!updateSubscriptionDetails) {
    throw new customError.BadRequestError(CONSTANT.RECORD_NOT_FOUND);
  }

  return await subscriptionRepository.find({_id: { $in: subscriptionIds }});
};

const activeSubscription = async (parameter , user) => {
  const { districtId } = parameter;
  if (!districtId) {
    throw new customError.NotFoundError(CONSTANT.DISTRICT_REQUIRED);
  }
  await validateDistricts(districtId, user);
  const activeSubscriptions =
    await subscriptionRepository.subscriptionActiveData(districtId);

  if (!activeSubscriptions) {
    throw new customError.NotFoundError(CONSTANT.RECORD_NOT_FOUND);
  }

  return activeSubscriptions;
};

const upcomingSubscription = async (parameter, user) => {
  const { districtId } = parameter;

  if (!districtId) {
    throw new customError.NotFoundError(CONSTANT.DISTRICT_REQUIRED);
  }
  await validateDistricts(districtId, user);
  const upcomingSubscriptions =
    await subscriptionRepository.subscriptionUpcomingData(districtId);

  if (!upcomingSubscriptions) {
    throw new customError.NotFoundError(CONSTANT.RECORD_NOT_FOUND);
  }

  return upcomingSubscriptions;
};

const getSubscriptionStatus = async (parameter, user) => {
  if (parameter.districtId) {
    //   // throw new customError.BadRequestError(CONSTANT.PLEASE_PROVIDE_DISTRICT_ID);
    
  //   const district = await districtRepository.findOne({
  //     _id: parameter.districtId,
  //     isActive: true,
  //     tenantId: user?.userId?.tenantId?.tenantId,
  //   });
  //   if (!district) {
  //   throw new customError.NotFoundError(
  //     `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
  //   );
  // }
  await validateDistricts(parameter.districtId, user);
  }
  let subscriptions;
  let query
   if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
  const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
  if (districtIdArray.length > 0) {
    query = { $in: districtIdArray };
  }
}
  if (parameter.count) {

    subscriptions = await subscriptionRepository.getSubscriptionStatusCount({
      districtId: parameter.districtId ? new ObjectId(parameter.districtId) : query,
      isActive: true,
      status: CONSTANT.ACTIVE,
    });
  } else {
    subscriptions = await subscriptionRepository.getSubscriptionStatus({
      districtId:  parameter?.districtId ? { $in: [ new ObjectId(parameter.districtId)] } : query ,
      isActive: true,
      status: CONSTANT.ACTIVE,
    });
  }

  return subscriptions;
};

const getSubscriptionStatusByState = async (parameter, user) => {
  if (!parameter.stateId) {
    throw new customError.BadRequestError(CONSTANT.PLEASE_PROVIDE_STATE_ID);
  }

   if (parameter.stateId) {
    await validateState(parameter.stateId, user);
  }
    if (parameter.districtId) {
      await validateDistricts(parameter.districtId, user);
    }
  
  let subscriptions;
    let query
   if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
  const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
  if (districtIdArray.length > 0) {
    query = { $in: districtIdArray };
  }
}

  if (parameter.count) {
    subscriptions =
      await subscriptionRepository.getSubscriptionStatusCountByState({
        districtId: parameter.districtId ? parameter.districtId : query,
        isActive: true,
        status: CONSTANT.ACTIVE,
      });
  } else {
    subscriptions = await subscriptionRepository.getSubscriptionStatusByState({
      districtId: parameter.districtId ? parameter.districtId : query,
      isActive: true,
      status: CONSTANT.ACTIVE,
    });
  }
  
  return subscriptions;
};

const listExpiringSubscriptionCountByNextSixMonths = async (params, user) => {
  let query;
  if (params.districtId) {
    await validateDistricts(params.districtId, user);
    query = { districtId: new ObjectId(params.districtId) };
  } else {
    if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
      const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
      if (districtIdArray.length > 0) {
        query = { districtId: { $in: districtIdArray } };
      }
    }else{
        return[]
      }
  }
  let SubscriptionCountForNextSixMonths =
    await subscriptionRepository.listExpiringSubscriptionCountByNextSixMonths(
      query
    );
  const result = SubscriptionCountForNextSixMonths;
  return result;
};

const listExpiringSubscriptionDetailsByNextSixMonths = async (params, user) => {
 let query;
  if (params.districtId) {
    await validateDistricts(params.districtId, user);
    query = { districtId: new ObjectId(params.districtId) };
  } else {
    if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
      const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
      if (districtIdArray.length > 0) {
        query = { districtId: { $in: districtIdArray } };
      }
    }else{
        return[]
      }
  }
  let SubscriptionCountForNextSixMonths =
    await subscriptionRepository.listExpiringSubscriptionDetailsByNextSixMonths(
      query
    );
  const result = SubscriptionCountForNextSixMonths;
  return result;
};

const bulkSubscribe = async (bulkdata, user) => {
  
  const productIds = bulkdata.map((item) => new ObjectId(item.productId));
  const products = await productRepository.productWithAllDetailsForBulk({
    _id: { $in: productIds },
    isActive: true,
  });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const unsuccessSub = await Promise.all(
    bulkdata.map(async (item) => {
      const district = await districtRepository.findOne({
    _id: item.districtId,
    isActive: true,
  });
  if (!district) {
    throw new customError.BadRequestError(CONSTANT.DISTRICT_NOT_FOUND);
  }
      const product = productMap.get(item.productId.toString());

      if (!product) {
        return {
          ...item,
          reason: `${CONSTANT.PRODUCT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`,
        };
      }
      if (product.categoryDetails?.categoryName === CONSTANT.BOOK) {
        return { ...item, reason: `${CONSTANT.CANT_SUBSCRIBE_BOOK}` };
      }
      const error = validationMiddleware(createSubscriptionSchema, item);
      if (error) {
        return { ...item, reason: error };
      }
     
      if(!product.stateId || product.stateId == undefined){
        throw new customError.BadRequestError("Product state not found");
      }
      if((user.stateId && product.stateId && user.stateId._id.toString() !== product.stateId.toString() ) || 
      (user?.districtIds?.length > 0 && !user?.districtIds?.some(districtId => districtId._id.toString() === item.districtId))) {
        return {
          ...item,
          reason: `${CONSTANT.PRODUCT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLocaleLowerCase()}`,
        };

      }
      const subUniqueId = await generateUniqueCode(
        item.districtId,
        district.districtCode
      );
      item.subUniqueId = subUniqueId;
      const createData = createSubscriptionDetails(
        item,
        user,
        district.stateId.toString(),
        product.categoryId
      );
      await subscriptionRepository.createSubscriptionWithAll(createData);
      return null;
    })
  );
  return unsuccessSub.filter(Boolean);
};

const subscriptionCountsByDistricts = async (parameter, user) => {
  let filter = {};
  if (parameter?.districtId) {
    let dist = {
      _id: parameter.districtId,
      isActive: true,
      tenantId: user.userId.tenantId.tenantId,
    };
    if (parameter?.districtId) {
      await validateDistricts(parameter.districtId, user);
    }
    if (user.stateId) {
      dist.stateId = user?.stateId?._id;
    }
    const district = await districtRepository.districtWithState(dist);
    if (!district || !district?.stateId.isActive) {
      throw new customError.BadRequestError(CONSTANT.DISTRICT_WITH_STATE_INACTIVE);
    }
    filter.districtId = new ObjectId(parameter.districtId);
  } else {
    let stateIds = [];
    if (user.stateId) {
      stateIds = [user.stateId._id];
    } else if (user?.districtIds?.length > 0) {
      stateIds = [user?.districtIds[0].stateId._id];
    }else{
      stateIds = await stateRepository.findAllStateIds({
        tenantId: user.userId.tenantId.tenantId,
        isActive: true,
      });
    }
    filter.stateIds = stateIds;
  }
  return await subscriptionRepository.countByDistricts(filter);
};

const getSubscriptionUserCountsByTopic = async (parameter,user) => {
   const { type, topic } = parameter;
   let searchCriteria;
   let result;
   if(type && !topic){
     throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD)
   }
   if (type ===  "list"){
     searchCriteria = { districtId : parameter.districtId ? new ObjectId(parameter?.districtId) : { $in:  user.districtIds.map((i) => i._id)}}
     result = subscriptionRepository.getSubscriptionListByTopic(searchCriteria,topic);
   } else {
     searchCriteria = { districtId :parameter.districtId ? new ObjectId(parameter?.districtId) : { $in:  user.districtIds.map((i) => i._id)}}
     result = await subscriptionRepository.getUserCountWithTopic(searchCriteria); 
   };

   return result;
}

const updateSubscriptionComplain = async (parameter, user) => {
   const { id, complaintStatus, complaint, adminRemarks, extendedDate } = parameter;

  if (!id) {
    throw new customError.BadRequestError(CONSTANT.PROVIDE_ID);
  }

  const isDistrictRole = [CONSTANT.DISTRICT_ADMIN_ROLE, CONSTANT.DISTRICT_MEMBER_ROLE].includes(user?.roleId?.role);

  if (isDistrictRole && (adminRemarks || extendedDate)) {
    throw new customError.BadRequestError(CONSTANT.NOT_AUTHORIZE);
  }

  if (typeof complaintStatus !== "undefined" && ![CONSTANT.RESOLVED, CONSTANT.RAISED].includes(complaintStatus)) {
    throw new customError.BadRequestError(CONSTANT.INVALID_COMPLAINT_STATUS);
  }

  const subscriptionData = await subscriptionRepository.findOne({
    _id: id,
    isActive: true,
  });

  if (!subscriptionData) {
    throw new customError.NotFoundError(CONSTANT.RECORD_NOT_FOUND);
  }

  const updateFields = {};

  if (typeof complaint !== "undefined") {
    updateFields.complaint = complaint;
  }
  if (typeof complaintStatus !== "undefined") {
    updateFields.complaintStatus = complaintStatus;
  }
  if (typeof adminRemarks !== "undefined") {
    updateFields.adminRemarks = adminRemarks;
  }
  if (typeof extendedDate !== "undefined") {
    updateFields.extendedDate = new Date(extendedDate);
  }

  if (Object.keys(updateFields).length === 0) {
    throw new customError.BadRequestError(CONSTANT.NO_FIELDS_TO_UPDATE || "No updatable fields provided");
  }

  updateFields.updatedAt = new Date();
  updateFields.updatedBy = user?.userId?._id;

  const updated = await subscriptionRepository.findOneAndUpdate({
    _id: id,
    ...updateFields,
  });

  if (!updated) {
    throw new customError.BadRequestError(CONSTANT.UPDATE_FAILED || "Failed to update subscription complaint");
  }

  return updated;
};

const subscriptionWebhook = async (parameter) =>{

  try {    
    const { subscriberData, subscriptionData } = await formatWooOrder(parameter);
    const newSubscription = await subscriptionRepository.create(subscriptionData);
    subscriberData.subscriptionId = newSubscription._id;
    const newSubscriber = await subscriberRepository.create(subscriberData);
    return{
      subscription: newSubscription,
      subscriber: newSubscriber
    }
  } catch (err) {    
    throw new Error(`Error creating subscription: ${err}`);
  }
};

module.exports = {
  createSubscription,
  updateSubscription,
  deleteSubscription,
  listSubscription,
  modifySubscriptionStatus,
  getSubscription,
  getSubscriptionStatus,
  getSubscriptionStatusByState,
  listExpiringSubscriptionCountByNextSixMonths,
  listExpiringSubscriptionDetailsByNextSixMonths,
  activeSubscription,
  upcomingSubscription,
  bulkSubscribe,
  subscriptionCountsByDistricts,
  getSubscriptionUserCountsByTopic,
  updateSubscriptionComplain,
  subscriptionWebhook
};
