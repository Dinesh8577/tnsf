const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const validationMiddleware = require("../middleware/validator");
const { createMembershipSchema, updateMembershipSchema } = require("../schemas/membershipSchema");
const customError = require("../config/errors/index");
const membershipRepository = require("../repository/membershipRepository");
const districtRepository = require("../repository/districtRepository");
const tenant = require("../model/tenant");
const CONSTANT = require("../utils/const");
const { generateMembershipUniqueId } = require("../utils/helperObject");


const createMembership = async (memberDetails ) => {
  const isNew = !memberDetails._id;
  const normalizedData = {
    ...memberDetails,
    guardianName: memberDetails.guardianName || null,
    interestedArea: memberDetails.interestedArea || null,
    participation: memberDetails.participation || null,
    willingToJoin: memberDetails.willingToJoin ? "Yes" : "No",
  };
  const error = validationMiddleware(createMembershipSchema, normalizedData);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (isNew) {
    normalizedData.status = "NEW";

    const district = await districtRepository.findOne({ districtName: memberDetails.district, tenantId: memberDetails.tenantId });

    if(!district){
       throw new customError.NotFoundError(CONSTANT.DISTRICT_NOT_FOUND);
    }
    const uniqueId = await generateMembershipUniqueId(district);
    normalizedData.uniqueId = uniqueId;
    return await membershipRepository.createMembership(normalizedData);
  } else {
    const { _id, ...rest } = normalizedData;
    const parameter = {
      _id,
      body: rest,
    };
    return await membershipRepository.findOneAndUpdate(parameter);
  }
};

const memberShipList=async(params,user)=>{
  const { page, limit, tenantId } = params;
  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const validTenant = await tenant.findOne({ tenantId });
  if (!validTenant) {
    throw new customError.BadRequestError(CONSTANT.INVALID_TENANT);
  }
  if (params?.district) {
    const isDistrictMactch = user.districtIds.some((d) => d.districtName.toLowerCase() == params.district.toLowerCase())
    if (!isDistrictMactch) return {
      "paginatedResults": [],
      "totalCount": 0
    }
  } else {
    let query
    if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
      const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
      if (districtIdArray.length > 0) {
        query = { $in: districtIdArray };
      }
    }
    const allDistrict = await districtRepository.findAll({ _id: query })
    if (!allDistrict) {
      return{ 
        "paginatedResults": [],
        "totalCount": 0}
      }
      const districtName=allDistrict.map((d)=>d.districtName)
      params.districts = {$in :districtName}
    }
  const pageNo = Number(page) || 1;
  const pageLimit = Number(limit) || 1;
  const skip = (pageNo - 1) * pageLimit;
  let memberShipList = await membershipRepository.memberShipList(
    params,
    skip,
    pageLimit
  );
  return memberShipList;
}

const updateMemberShipPaymentStatus  = async(parameter) => {
  const error = validationMiddleware(updateMembershipSchema, parameter.body);
  if(error) {
    throw new customError.BadRequestError(error);
  }
  const member = await membershipRepository.findOne({_id:parameter.id});
  if (!member) {
    throw new customError.NotFoundError(CONSTANT.MEMBERSHIP_NOT_FOUND);
  }
  parameter.body.isActive = true;
  const membershipForm = await membershipRepository.findOneAndUpdate(parameter);
  return membershipForm;
}

const getPendingPaymentMemberships = async(params) => {
  const {mobileNumber} = params;
  if (!mobileNumber) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const pendingPaymentMemberships = await membershipRepository.findOne(params);
  if (!pendingPaymentMemberships) {
    throw new customError.NotFoundError(CONSTANT.MEMBERSHIP_NOT_FOUND);
  }
  return pendingPaymentMemberships;
}

const getMembershipCounts = async (parameter,user) => {
  
  // if(parameter?.districtName){ 
  //   parameter.district = parameter.districtName
  //   delete parameter.districtName
  // };
    if (parameter?.districtName) {
      parameter.district = parameter.districtName
      delete parameter.districtName
    } else {
      let query
      if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
        const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
        if (districtIdArray.length > 0) {
          query = { $in: districtIdArray };
        }
      }
      const allDistrict = await districtRepository.findAll({_id:query})
      const districtName=allDistrict.map((d)=>d.districtName)
        parameter.district = {$in :districtName}
          delete parameter.districtName
        }
  const validTenant = await tenant.findOne({tenantId:parameter?.tenantId});
  if(!parameter?.tenantId){
    throw new customError.BadRequestError(CONSTANT.TENANT_ID_REQUIRED);
  }else if(!validTenant){
    throw new customError.BadRequestError(CONSTANT.INVALID_TENANT);
  }
  else if(parameter?.tenantId !== user.userId.tenantId.tenantId){
    throw new customError.UnauthorizedError(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU);
  }
  else{
    parameter.tenantId = parameter.tenantId;
  }
  const memberShipCounts = await membershipRepository.getMemberShipCountsByDistrict(parameter);
  return memberShipCounts[0] && Object.keys(memberShipCounts[0]).length > 0
  ? memberShipCounts[0]
  : { newCount: 0, Active: 0, inActive: 0 };
}

const getMembershipListByType = async (parameter,user) => {
   let query = { tenantId: user?.userId?.tenantId?.tenantId };

   const defaultTypes = ["Active","New","InActive"]

    if(!parameter.type || !defaultTypes.includes(parameter.type)){
      throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD)
    }

     if (parameter?.districtName) {
    query.district = parameter.districtName
  } else {
    let arrayId
    if (user?.districtIds && Array.isArray(user?.districtIds) && user?.districtIds.length > 0) {
      const districtIdArray = user?.districtIds.map(d => d._id ? new ObjectId(d._id) : null).filter(Boolean);
      if (districtIdArray.length > 0) {
        arrayId = { $in: districtIdArray };
      }
    }
    const allDistrict = await districtRepository.findAll({_id:arrayId})
    const districtName=allDistrict.map((d)=>d.districtName)
      query.district = {$in :districtName}
      }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

     if (parameter.type === defaultTypes[1]) {
      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    } else if (parameter.type === defaultTypes[0]) {
      query.isActive = true;
    } else if (parameter.type === defaultTypes[2]) {
      query.isActive = false;
    }
    const result = await membershipRepository.findAll(query)
    return result
}

const updateMembershipStatus = async (parameter) => {
  
  const {id, body,user} = parameter;
  
  if(!id || !ObjectId.isValid(id)|| !parameter) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const member = await membershipRepository.findOne({_id:id});
  if (!member) {
    throw new customError.NotFoundError(CONSTANT.MEMBERSHIP_NOT_FOUND);
  }
  const memberShipData = {
    updatedBy: user.userId._id,
    updatedAt: new Date(),
  }
  if(body.isActive){
    if(!member.isActive && member.paymentStatus === CONSTANT.PENDING && !member.paymentReferenceId) {
      if (!body.paymentReferenceId) {
        throw new customError.BadRequestError(CONSTANT.PAYMENT_ID_REQUIRED_TO_ACTIVATE);
      }
      if(/^[a-zA-Z0-9_\-\/]{10,30}$/.test(body.paymentReferenceId.trim()) === false) {
        throw new customError.BadRequestError(CONSTANT.INVALID_PAYMENT_REFERENCE_ID);
      }
      memberShipData.paymentReferenceId = body.paymentReferenceId;
      memberShipData.paymentStatus = CONSTANT.COMPLETED;
      memberShipData.isActive = true;
      }
    else if(body.isActive && member.paymentStatus=== CONSTANT.COMPLETED && member.paymentReferenceId) {
      memberShipData.isActive = true;
    } else{
      memberShipData.isActive = body.isActive;
    }
  }
  else{
    memberShipData.isActive = false;
  }
    
  const memberShip = await membershipRepository.findOneAndUpdate(
    {
      id,
      body:memberShipData
    }
  );
  return memberShip;
}

module.exports = { 
  createMembership,
  memberShipList,
  updateMemberShipPaymentStatus,
  getPendingPaymentMemberships,
  getMembershipCounts,
  getMembershipListByType,
  updateMembershipStatus
};

