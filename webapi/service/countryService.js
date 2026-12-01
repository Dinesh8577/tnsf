const validationMiddleware = require("../middleware/validator");
const {
  createCountrySchema,
  updateCountrySchema,
} = require("../schemas/countrySchema");
const customError = require("../config/errors/index");
const countryRepository = require("../repository/countryRepository");
const tenantRepository = require("../repository/tenantRepository");
const CONSTANT = require("../utils/const");
const { createCountryDetails } = require("../utils/helperMethods");

const createCountry = async (createParameter, user) => {
  const error = validationMiddleware(createCountrySchema, createParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const tenant= await tenantRepository.findOne({tenantId:createParameter.tenantId,isActive:true})
  if (!tenant) {
    throw new customError.BadRequestError(CONSTANT.INVALID_TENANT);
  }
  const country = await countryRepository.createCountry(createParameter);
  country.createdBy = user.userId._id;
  country.updatedBy = user.userId._id;
  country.createdAt = Date.now();
  country.updatedAt = Date.now();
  await country.save();
  return createCountryDetails(country);
};

const listCountry = async (user, parameter) => {
  let searchCriteria;
  if (user?.stateId?.countryId && (!user.stateId || !user?.districtIds?.length > 0 )  ) {
    searchCriteria = {
      _id: user?.stateId?.countryId,
      isActive: true,
    };
  } else {
    if (!parameter.tenantId) {
      throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
    }
    if (user.userId.tenantId.tenantId != parameter.tenantId) {
      throw new customError.BadRequestError(CONSTANT.TENANT_NOT_RELATED);
    }
    searchCriteria = { isActive: true, tenantId: parameter.tenantId };
  }
  const country = await countryRepository.findAll(searchCriteria);
  let result = country.map((value) => createCountryDetails(value));
  return result;
};

const updateCountry = async ({ user, body }) => {
  const { _id, ...updateParameter } = body; // eslint-disable-line no-unused-vars
  const error = validationMiddleware(updateCountrySchema, updateParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const parameter = {
    _id: body._id,
    countryName: body.countryName,
    countryCode: body.countryCode,
  };
  const country = await countryRepository.findOneAndUpdate(parameter);
  country.updatedBy = user.userId._id;
  country.updatedAt = Date.now();
  await country.save();
  return createCountryDetails(country);
};

const deleteCountry = async ({ user, id }) => {
  const country = await countryRepository.countryWithState(id);
  if (!country) {
    throw new customError.NotFoundError(CONSTANT.ITEM_NOT_FOUND);
  }
  if (country.states == 0) {
    const parameter = {
      _id: id,
      isActive: false,
      updatedBy: user.userId.id,
      updatedAt: new Date(),
    };
    await countryRepository.findOneAndUpdate(parameter);
    return createCountryDetails(country);
  } else {
    throw new customError.UnprocessibleEntity(CONSTANT.COUNTRY_DELETION_FAILED);
  }
};

module.exports = { createCountry, listCountry, updateCountry, deleteCountry };
