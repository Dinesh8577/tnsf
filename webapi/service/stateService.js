const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const validationMiddleware = require("../middleware/validator");
const {
  createStateSchema,
  updateStateSchema,
} = require("../schemas/stateSchema");
const stateRepository = require("../repository/stateRepository");
const countryRepository = require("../repository/countryRepository");
const tenantRepository = require("../repository/tenantRepository");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const { createStateResponseObject } = require("../utils/helperMethods");

const createState = async (parameter, user) => {
  const error = validationMiddleware(createStateSchema, parameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (user.userId.tenantId.tenantId!=parameter.tenantId) {
    throw new customError.BadRequestError(CONSTANT.TENANT_NOT_RELATED);
  }
  const country = await countryRepository.findOne({
    _id: parameter.countryId,
    isActive: true,
  });
  if (!country) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  if (country.tenantId.toLowerCase() !== parameter.tenantId.toLowerCase()) {
    throw new customError.BadRequestError(
      `The ${CONSTANT.COUNTRY
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  }
  let stateParameter = { ...parameter };
  stateParameter.createdAt = Date.now();
  stateParameter.createdBy = user.userId_id;
  stateParameter.updatedBy = user.userId._id;
  stateParameter.updatedAt = Date.now();
  const state = await stateRepository.createState(stateParameter);
  return createStateResponseObject(state);
};

const getState = async (parameter, user) => {
  const state = await stateRepository.getStatesWithCountryDetails({
    _id: new ObjectId(parameter.id),
  });
  if (state.length == 0) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  if (user.userId.tenantId.tenantId!=state[0]?.tenantId) {
    throw new customError.BadRequestError(CONSTANT.TENANT_NOT_RELATED);
  }
    return state[0]
};

const editState = async (id, parameter, user) => {
  const error = validationMiddleware(updateStateSchema, parameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  await getState(id, user);
  let updateState = {
    stateName: parameter?.stateName,
    stateCode: parameter?.stateCode,
    updatedBy: user.userId_id,
    updatedAt: Date.now(),
  };

  if (!user.stateId && !user?.districtIds?.length > 0) {

    const country = await countryRepository.findOne({ _id: parameter.countryId })

    if (!country) {
      throw new customError.NotFoundError(
        `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
      );
    }

    if (country?.tenantId.toLowerCase() !== user?.roleId?.tenantId.toLowerCase()) {
      throw new customError.BadRequestError(
        `The ${CONSTANT.COUNTRY
        } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
      );
    }

    updateState.countryId = parameter?.countryId;
  }

  const state = await stateRepository.updateStateAndFetchWithCountryDetails({
    _id: id.id,
    ...updateState,
  });
  return state;
};

const deleteState = async (id, user) => {
  await getState(id, user);
  const stateDetails = await stateRepository.findStateWithDetails(id);
  if( user?.stateId || !user?.stateId && user?.districtIds?.length > 0 ) {
   if (user?.stateId && stateDetails[0]?._id?.toString() !== user?.stateId?._id?.toString() ||
  !user?.stateId && user?.districtIds?.length > 0 && !user?.districtIds?.some(districtId => districtId._id.toString() === stateDetails[0]?._id?.toString())) {
      throw new customError.BadRequestError(
        `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
      );
    }
  }
  if (stateDetails.length == 0) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND} ${CONSTANT.MAY_INACTIVE}`
    );
  }
  if (stateDetails[0]?.districts?.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_DISTRICTS
    );
  }
  if (stateDetails[0]?.userRoles?.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_USERS
    );
  }
  if (stateDetails[0]?.subscriptions?.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_SUBSCRIPTION
    );
  }
  let updateState = {
    isActive: false,
    updatedBy: user.userId._id,
    updatedAt: Date.now(),
  };
  const state = await stateRepository.updateStateAndFetchWithCountryDetails({
    _id: id.id,
    ...updateState,
  });
  return state
};

const listState = async (query, user) => {
  let search = {
  };
  if (!user?.stateId && !user?.districtIds?.length > 0) {
    if (query?.tenantId) {
      if (query?.tenantId != user?.roleId?.tenantId) {
        throw new customError.BadRequestError(
          `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
        );
      }
    }
    if (query?.countryId) {
      search.countryId = new ObjectId(query?.countryId);
    }
    search.tenantId = user?.roleId?.tenantId;
  }
  if (user?.stateId || (!user.stateId && user?.districtIds?.length > 0)) {
    if (query?.tenantId) {
      if (query?.tenantId != user?.roleId?.tenantId) {
        throw new customError.BadRequestError(
          `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
        );
      }
    }
    if (query?.countryId) {
      if (user?.stateId && query?.countryId != user?.stateId?.countryId?.toString()) {
        throw new customError.BadRequestError(
          `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_BELONGS} the ${CONSTANT.TENANT}`
        );
      }
    }
    search.tenantId = user?.roleId?.tenantId;
    if (user?.stateId) {
      search.countryId = user?.stateId?.countryId;
    }else{
      const state = await stateRepository.findOne({
        _id: user?.districtIds[0].stateId,
        isActive: true,
      });
      search.countryId = state.countryId;

    }
  }
  const tenant = await tenantRepository.findOne({
    tenantId: search.tenantId,
    isActive: true,
  });
  if (!tenant) {
    throw new customError.NotFoundError(
      `${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  if (search?.countryId) {
    const country = await countryRepository.findOne({
      _id: search.countryId,
      isActive: true,
    });
    if (!country) {
      throw new customError.NotFoundError(
        `${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
      );
    }
    if (tenant.tenantId !== country.tenantId) {
      throw new customError.BadRequestError(
        `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_BELONGS} the ${CONSTANT.TENANT}`
      );
    }
  }
  const states = await stateRepository.getStatesWithCountryDetails(search);
  if (states.length == 0) {
    throw new customError.NotFoundError(
      `${CONSTANT.STATE} ${CONSTANT.RECORDS_NOT_FOUND}`
    );
  }
  return states;
};

module.exports = { createState, getState, editState, deleteState, listState };
