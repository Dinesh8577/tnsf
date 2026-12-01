const state = require("../model/state");
const State = require("../model/state");
const CONSTANT = require("../utils/const");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const findOne = async (parameter) => {
  return await State.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findAll = async (parameter) => {
  return await State.find(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const createState = async (StateDetails) => {
  return await State.create(StateDetails);
};

const updateState = async (id) => {
  return await State.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await State.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

const findStateWithDetails = async (parameter) => {
  return await State.aggregate([
    {
      $match: {
        _id: new ObjectId(parameter.id),
        isActive: true,
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_DISTRICT,
        localField: "_id",
        foreignField: "stateId",
        as: "districts",
      },
    },
    {
      $addFields: {
        districts: {
          $filter: {
            input: "$districts",
            as: "district",
            cond: { $eq: ["$$district.isActive", true] },
          },
        },
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_TENANT,
        let: { tenantId: { $ifNull: [parameter.tenantId, "$tenantId"] } },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$tenantId", "$$tenantId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "tenant",
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_USER_ROLE,
        localField: "_id",
        foreignField: "stateId",
        as: "userRoles",
      },
    },
    {
      $addFields: {
        userRoles: {
          $filter: {
            input: "$userRoles",
            as: "userRole",
            cond: { $eq: ["$$userRole.isActive", true] },
          },
        },
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_SUBSCRIPTION,
        localField: "_id",
        foreignField: "stateId",
        as: "subscriptions",
      },
    },
    {
      $addFields: {
        subscriptions: {
          $filter: {
            input: "$subscriptions",
            as: "subscription",
            cond: { $eq: ["$$subscription.isActive", true] },
          },
        },
      },
    },
    {
      $project: {
        _id: 1,
        stateName: 1,
        stateCode: 1,
        countryId: 1,
        tenant: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
        districts: 1,
        userRoles: 1,
        subscriptions: 1,
      },
    },
  ]);
};

const getStatesWithCountryDetails = async (parameter) => {
  const states = await mongoose.model(CONSTANT.COLLECTION_STATE).aggregate([
    {
      $match: parameter,
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_COUNTRY,
        localField: "countryId",
        foreignField: "_id",
        as: "countryDetails",
      },
    },
    {
      $unwind: "$countryDetails",
    },
    {
      $project: {
        _id: 1,
        stateName: 1,
        stateCode: 1,
        tenantId: 1,
        isActive: 1,
        createdAt: 1,
        createdBy: 1,
        updatedAt: 1,
        updatedBy: 1,
        countryId: "$countryDetails._id",
        countryName: "$countryDetails.countryName",
        countryCode: "$countryDetails.countryCode",
        status: {
          $cond: {
            if: { $eq: ["$isActive", true] },
            then: "active",
            else: "inactive",
          },
        },
      },
    },
  ]);
  return states;
};

const updateStateAndFetchWithCountryDetails = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }

  const updatedState = await State.findOneAndUpdate(
    { _id: parameter._id },
    parameter,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate({
      path: "countryId",
      select: "countryName countryCode",
    })
    .collation({ locale: "en", strength: 2 });

  if (updatedState) {
    const result = {
      _id: updatedState._id,
      stateName: updatedState.stateName,
      stateCode: updatedState.stateCode,
      tenantId: updatedState.tenantId,
      isActive: updatedState.isActive,
      createdAt: updatedState.createdAt,
      createdBy: updatedState.createdBy,
      updatedAt: updatedState.updatedAt,
      updatedBy: updatedState.updatedBy,
      countryId: updatedState.countryId._id,
      countryName: updatedState.countryId.countryName,
      countryCode: updatedState.countryId.countryCode,
      status: updatedState.isActive ? "active" : "inactive",
    };
    return result;
  }
  return null;
};

const findAllStateIds = async (parameter) => {
  return await state
    .distinct("_id", parameter)
    .collation({ locale: "en", strength: 2 });
};

module.exports = {
  findOne,
  findAll,
  createState,
  updateState,
  findOneAndUpdate,
  findStateWithDetails,
  getStatesWithCountryDetails,
  updateStateAndFetchWithCountryDetails,
  findAllStateIds,
};
