const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const validationMiddleware = require("../middleware/validator");
const {
  createThulirSchema,
  updateThulirFormSchema,
} = require("../schemas/thulirFormSchema");
const thulirRepository = require("../repository/thulirRepository");
const districtRepository = require("../repository/districtRepository");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const tenant = require("../model/tenant");
const { generateThulirUniqueId } = require("../utils/helperObject");

const createThulirForm = async (formData, _user) => {
  const error = validationMiddleware(createThulirSchema, formData);

  if (error) {
    throw new customError.BadRequestError(error);
  }
  
  if (!formData._id) {
    const district = await districtRepository.findOne({ districtName: formData.district, tenantId: formData.tenantId });

    if(!district){
      throw new customError.NotFoundError(CONSTANT.DISTRICT_NOT_FOUND)
    }

    const uniqueId = await generateThulirUniqueId(district)
    formData.uniqueId = uniqueId;

    formData.schoolName =
      formData.schoolName === "" ? null : formData.schoolName;
    formData.schoolType =
      formData.schoolType === "" ? null : formData.schoolType;
    formData.status = "NEW";
    const newData = await thulirRepository.createThulir(formData);
    return newData;
  } else {
    const { _id, ...rest } = formData;
    const parameter = {
      _id,
      body: rest,
    };

    const updatedThulirMember =
      await thulirRepository.findOneAndUpdate(parameter);
    return updatedThulirMember;
  }
};

const updateThulirFormPaymentStatus = async (parameter) => {
  if (!parameter || !parameter.body) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const error = validationMiddleware(updateThulirFormSchema, parameter.body);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const member = await thulirRepository.findOne({ _id: parameter._id });
  if (!member) {
    throw new customError.NotFoundError(CONSTANT.THULIR_FORM_NOT_FOUND);
  }
  parameter.body.isActive = true;
  const membershipForm = await thulirRepository.findOneAndUpdate(parameter);
  return membershipForm;
};

const getThulirMembersList = async (params,user) => {
  const { page, limit, tenantId } = params;

  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const validTenant = await tenant.findOne({tenantId});
  if (!validTenant) {
    throw new customError.BadRequestError(CONSTANT.INVALID_TENANT);
  }
  if (params?.district) {
      const districtnameArray = user.districtIds.map((d) => d.districtName)
      const isDistrictMactch= districtnameArray.includes(params.district)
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

  const thulirMemberList = await thulirRepository.getThulirMembersList(
    params,
    skip,
    pageLimit,
  );
  return thulirMemberList;
};
const getPendingPaymentThulirMember = async (parameter) => {
  if (!parameter.email) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const thulirMemberList = await thulirRepository.findOne(parameter);
  if (!thulirMemberList) {
    throw new customError.NotFoundError(CONSTANT.THULIR_MEMBER_NOT_FOUND);
  }
  return thulirMemberList;
};
const getThulirMembersCountByStatus = async (parameter, user) => {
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
  const thulirMemberList = await thulirRepository.getThulirMembersCountByStatus(parameter);
  if (!thulirMemberList) {
    throw new customError.NotFoundError(CONSTANT.THULIR_MEMBER_NOT_FOUND);
  }
  return thulirMemberList;
}
const   getThulirMembersDetailsByStatus = async(parameter,user)=>{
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
  const thulirMemberList = await thulirRepository.getThulirMembersDetailsByStatus(parameter);
  if (!thulirMemberList) {
    throw new customError.NotFoundError(CONSTANT.THULIR_MEMBER_NOT_FOUND);
  }
  return thulirMemberList;
}

const updateThulirMemberStatus = async (parameter,user) => {
  const {
    userId,
    isActive,
    paymentReferenceId,
  } = parameter;

  if (!userId) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const thulirUser = await thulirRepository.findOne({ _id: new ObjectId(userId) });
  if (!thulirUser) {
    throw new customError.NotFoundError(CONSTANT.THULIR_MEMBER_NOT_FOUND);
  }

  const updateObj = {
    updatedAt: new Date(),
    updatedBy: user.userId._id,
    isActive,
    paymentStatus: thulirUser.paymentStatus
  };

  if (isActive) {
    const isPaymentPending = thulirUser.paymentStatus === CONSTANT.PENDING;
    const noPaymentDetails = !thulirUser.paymentReferenceId;

    if (isPaymentPending || noPaymentDetails) {
      if (!paymentReferenceId ) {
        throw new customError.BadRequestError(CONSTANT.PAYMENT_ID_REQUIRED_TO_ACTIVATE)
      }

      if (paymentReferenceId) {
        if (!/^[a-zA-Z0-9_\-\/]{10,30}$/.test(paymentReferenceId)) {
          throw new customError.BadRequestError(CONSTANT.INVALID_PAYMENT_REFERENCE_ID);
        }
        updateObj.paymentReferenceId = paymentReferenceId;
        updateObj.paymentStatus = CONSTANT.COMPLETED;
      }
    } else {
      updateObj.isActive = isActive;
    }

  } else {
    updateObj.isActive = false;
  }

  const result = await thulirRepository.findOneAndUpdate({ _id: userId ,body: updateObj  } );

  return result
};


module.exports = {
  createThulirForm,
  updateThulirFormPaymentStatus,
  getThulirMembersList,
  getPendingPaymentThulirMember,
  getThulirMembersCountByStatus,
  getThulirMembersDetailsByStatus,
  updateThulirMemberStatus
};
