const District = require("../model/district");
const state = require("../model/state");
const CONSTANT = require("../utils/const");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const find = async(parameter)=>{
  return await District.find(parameter).collation({
    locale: "en",
    strength: 2,
  });
}

const findOne = async (parameter) => {
  return await District.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findAll = async (parameter) => {
  return await District.find(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findByIds = async (districtIds) => {
  return await District.find({
    _id: { $in: districtIds }
  }).collation({
    locale: "en",
    strength: 2,
  }).populate({
      path: "stateId",
      model: state,
    });
};


const createDistrict = async (DistrictDetails) => {
  return await District.create(DistrictDetails);
};

const updateDistrict = async (id) => {
  return await District.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await District.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

const districtWithUser = async (id) => {
  const result = await District.aggregate([
    {
      $match: {
        _id: new ObjectId(id),
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "userRole",
        let: { districtId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $in: ["$$districtId", "$districtIds"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "users",
      },
    },
  ]);
  return result[0];
};

const sameTenantDistrictState = async (parameter) => {
  const result = await District.aggregate([
    {
      $match: parameter,
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_STATE,
        localField: "stateId",
        foreignField: "_id",
        as: "state",
      },
    },
  ]);
  return result;
};

const sameCountryDistrictState = async (countryId) => {
  const result = await District.aggregate([
    {
      $lookup: {
        from: CONSTANT.COLLECTION_STATE,
        localField: "stateId",
        foreignField: "_id",
        as: "state",
      },
    },
    {
      $unwind: "$state",
    },
    {
      $match: {
        "state.countryId": countryId,
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_COUNTRY,
        localField: "state.countryId",
        foreignField: "_id",
        as: "country",
      },
    },
    {
      $unwind: "$country",
    },
    {
      $project: {
        _id: 1,
        districtName: 1,
        districtCode: 1,
        stateId: "$state._id",
        stateName: "$state.stateName",
        stateCode: "$state.stateCode",
        tenantId: 1,
        status: "$state.isActive" ? "Active" : "Inactive",
        createdAt: 1,
      },
    },
  ]);
  return result;
};

const districtWithState = async (parameter) => {
  return await District.findOne(parameter)
    .collation({ locale: "en", strength: 2 })
    .populate({
      path: "stateId",
      model: state,
    });
};

const findAllDistWithState = async (parameter) => {
  const result = await District.aggregate([
    { $match: parameter },
    { $group: { _id: null, ids: { $push: "$_id" } } },
    { $project: { _id: 0, ids: 1 } },
  ]);
  return result.length ? result[0].ids : [];
};

module.exports = {
  find,
  findOne,
  findAll,
  createDistrict,
  updateDistrict,
  findOneAndUpdate,
  districtWithUser,
  sameCountryDistrictState,
  sameTenantDistrictState,
  districtWithState,
  findAllDistWithState,
  findByIds
};
