const validationMiddleware = require("../middleware/validator");
const {
  createDistrictSchema,
  updateDistrictSchema,
} = require("../schemas/districtSchema");
const customError = require("../config/errors/index");
const stateRepository = require("../repository/stateRepository");
const districtRepository = require("../repository/districtRepository");
const tenantRepository = require("../repository/tenantRepository")
const CONSTANT = require("../utils/const");
const { createDistrictDetails, createDistrictList } = require("../utils/helperMethods");
const mongoose = require("mongoose");

const createDistrict = async (createParameter, user) => {
  const error = validationMiddleware(createDistrictSchema, createParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const existDistrictCode=await districtRepository.findOne({districtCode:createParameter.districtCode,tenantId: createParameter.tenantId});
  if(existDistrictCode){
    throw new customError.NotFoundError(CONSTANT.DISTRICT_CODE_EXIST);
  }
  const state = await stateRepository.findOne({ _id: createParameter.stateId });
  if (user?.stateId || user?.districtIds?.length > 0) {
    if (!state) {
      throw new customError.NotFoundError(CONSTANT.STATE_NOT_FOUND);
    }
    if (user?.roleId?.tenantId != createParameter.tenantId) {
      throw new customError.UnprocessibleEntity(CONSTANT.INVALID_TENANT);
    }
    if (user?.stateId && user?.stateId?._id != state._id.toString()) {
      throw new customError.UnprocessibleEntity(CONSTANT.CANT_CREATE_DISTRICT);
    };
    if (!user?.stateId &&user?.districtIds?.length > 0 && !user?.districtIds.some(districtId => districtId.stateId.toString() === createParameter.stateId)) {
      throw new customError.UnprocessibleEntity(CONSTANT.CANT_CREATE_DISTRICT);
    }
  } else {
    if (user.userId.tenantId.tenantId != createParameter.tenantId) {
      throw new customError.BadRequestError(CONSTANT.TENANT_NOT_RELATED);
    }
  }
  const district = await districtRepository.createDistrict(createParameter);
  district.createdBy = user.userId?._id;
  district.updatedBy = user.userId?._id;
  district.createdAt = Date.now();
  district.updatedAt = Date.now();
  await district.save();
  return createDistrictDetails(district);
};

const listDistrict = async (user, parameter) => {
  const { tenantId, stateId } = parameter
  if (user.userId.tenantId.tenantId != parameter.tenantId) {
    throw new customError.BadRequestError(CONSTANT.TENANT_NOT_RELATED);
  }
  let searchCriteria
  if (!user.stateId && user?.districtIds?.length > 0) {
    searchCriteria = { tenantId: tenantId, stateId: user?.districtIds[0].stateId }
  } else if (user.stateId || stateId ) {
    searchCriteria = { tenantId: tenantId, stateId: user?.stateId?._id ?? new mongoose.Types.ObjectId(stateId) }
  } else {
    searchCriteria = { tenantId: tenantId }
  };

  
    const district = await districtRepository.sameTenantDistrictState(searchCriteria);
    let result = district.map((value) => createDistrictList(value));
    return result;
};

const listPublicDistrict = async (parameter) => {
  const { tenantId } = parameter

  if(!tenantId){
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD)
  }

  const tenant = await tenantRepository.findOne({tenantId})

  if(!tenant){
    throw new customError.NotFoundError(CONSTANT.TENANT_NOT_FOUND)
  }
  let searchCriteria = { tenantId , isActive: true }
  const district = await districtRepository.sameTenantDistrictState(searchCriteria);
  let result = district.map((value) => createDistrictList(value));
  return result;
}

const updateDistrict = async ({ user, body }) => {
  const { _id, ...parameter } = body;
  const error = validationMiddleware(updateDistrictSchema, parameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
const district = await districtRepository.findOne({ _id: _id });
  if (user.stateId && user.stateId._id != district.stateId.toString() ||  !user.stateId && user?.districtIds?.length > 0 &&
   !user?.districtIds.some(districtId => districtId._id.toString() === _id)) {
    throw new customError.UnprocessibleEntity(CONSTANT.DISTRICT_NOT_RELATED);
  }
  const updatedDistrict = await districtRepository.findOneAndUpdate({
    districtName: body.districtName,
    districtCode: body.districtCode,
    stateId: body.stateId,
    updatedBy: user.userId?.id,
    _id: body._id,
    updatedAt: Date.now(),
  })
  return createDistrictDetails(updatedDistrict);
};

const deleteDistrict = async ({ user, id }) => {
  const district = await districtRepository.districtWithUser(id);
  if (!district) {
    const isDeleted = await districtRepository.findOne({ _id: id })
    if(isDeleted && !isDeleted.isActive){
       const parameter = {
         _id: id,
         isActive: !isDeleted.isActive,
         updatedBy: user.userId?.id,
         updatedAt: new Date(),
       };
       await districtRepository.findOneAndUpdate(parameter); 
       
       return{ message: CONSTANT.DISTRICT_ACTIVATED , details: createDistrictDetails(isDeleted) }    
    }
    throw new customError.NotFoundError(CONSTANT.ITEM_NOT_FOUND);
  }
  if (user.stateId && user.stateId._id != district.stateId.toString() ||  !user.stateId && user?.districtIds?.length > 0 &&
   !user?.districtIds.some(districtId => districtId._id.toString() === district._id.toString())) {
      throw new customError.UnprocessibleEntity(CONSTANT.DISTRICT_NOT_RELATED);
  }
  if (district.users.length !== 0) {
    throw new customError.UnprocessibleEntity(
      CONSTANT.DISTRICT_DELETION_FAILED_DUE_TO_USER
    );
  }
  const parameter = {
    _id: id,
    isActive: false,
    updatedBy: user.userId?.id,
    updatedAt: new Date(),
  };
  await districtRepository.findOneAndUpdate(parameter);
  return { message: CONSTANT.DISTRICT_DELETED, details: createDistrictDetails(district)};
};

const viewDistrict = async ({ id }) => {
  const district = await districtRepository.findOne({ _id: id });
  if (!district) {
    throw new customError.NotFoundError(CONSTANT.ITEM_NOT_FOUND);
  }
  return createDistrictDetails(district);
};

module.exports = {
  createDistrict,
  listDistrict,
  listPublicDistrict,
  updateDistrict,
  deleteDistrict,
  viewDistrict,
};
