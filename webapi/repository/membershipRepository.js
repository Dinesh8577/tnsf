const membership = require("../model/membership");

const createMembership = async (MembershipDetails) => {
  return await membership.create(MembershipDetails);
};

const findOne = async (parameter) => {
  return await membership
    .findOne(parameter)
    .collation({ locale: "en", strength: 2 });
};

const findOneAndUpdate = async (parameter) => {
  return await membership
    .findOneAndUpdate({ _id: parameter.id }, parameter.body, {
      new: true,
      runValidators: true,
    })
    .collation({ locale: "en", strength: 2 });
};

const getLatestDocument = async (parameter) => {
  return await membership.findOne(parameter).sort({ _id: -1 })
}

const memberShipList = async (params, skip, pageLimit) => {
  const aggregatePipeline = [
    {
      $match: {
        tenantId: params.tenantId,
        district: params.districts ? params.districts : params.district,
        ...(params && params.name && {
          name: {
            $regex: new RegExp(params.name.toString().trim(), "i"),
          },
        }),
        ...(params && params.uniqueId && {
          uniqueId: {
            $regex: new RegExp(params.uniqueId.toString().trim(), "i"),
          },
        }),
        ...(params && params.district && {
          district: {
            $regex: new RegExp(params.district.toString().trim(), "i"),
          },
        }),
        ...(params && params.city && {
          city: {
            $regex: new RegExp(params.city.toString().trim(), "i"),
          },
        }),
        ...(params && params.state && {
          state: {
            $regex: new RegExp(params.state.toString().trim(), "i"),
          },
        }),
        ...(params && params.mobileNumber && {
          mobileNumber: {
            $regex: new RegExp(params.mobileNumber.toString().trim(), "i"),
          },
        }),
        ...(params && params.interestedArea && {
          interestedArea: {
            $regex: new RegExp(params.interestedArea.toString().trim(), "i"),
          },
        }),
      },
    },
    {
      $lookup: {
        from: "user",
        localField: "updatedBy",
        foreignField: "_id",
        as: "updatedByDetails",
      },
    },
    {
      $unwind: {
        path: "$updatedByDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $addFields: {
        updatedBy: {
          $cond: {
            if: {
              $and: [
                { $ne: ["$updatedByDetails.firstName", null] },
                { $ne: ["$updatedByDetails.firstName", ""] },
                { $ne: ["$updatedByDetails.lastName", null] },
                { $ne: ["$updatedByDetails.lastName", ""] },
              ],
            },
            then: {
              $concat: [
                { $ifNull: ["$updatedByDetails.firstName", ""] },
                " ",
                { $ifNull: ["$updatedByDetails.lastName", ""] },
              ],
            },
            else: "",
          },
        },
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $facet: {
        paginatedResults: [
          { $skip: skip },
          { $limit: pageLimit },
          {
            $project: {
              _id: 1,
              tenantId: 1,
              mobileNumber: 1,
              name: 1,
              district: 1,
              city: 1,
              age: 1,
              occupation: 1,
              workLocation: 1,
              residentialAddress: 1,
              state: 1,
              pinCode: 1,
              guardianName: 1,
              interestedArea: 1,
              participation: 1,
              willingToJoin: 1,
              isActive: 1,
              status: 1,
              razorpayOrderId: 1,
              razorpayPaymentId: 1,
              paymentStatus: 1,
              paymentReferenceId: 1,
              uniqueId:1,
              createdBy: 1,
              createdAt: 1,
              updatedBy: 1,
              updatedAt: 1,
            },
          },
        ],
        totalCount: [{ $count: "count" }],
      },
    },
    {
      $project: {
        paginatedResults: 1,
        totalCount: {
          $cond: {
            if: { $eq: [{ $size: "$totalCount" }, 0] },
            then: 0,
            else: { $arrayElemAt: ["$totalCount.count", 0] },
          },
        },
      },
    },
  ];

  const result = await membership.aggregate(aggregatePipeline);

  return result[0];
};

const getMemberShipCountsByDistrict = async (parameter, _user) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  
  const aggregationResults = await membership.aggregate([
    { $match: parameter },
    {
      $facet: {
        newCount: [
          {
            $match: {
              createdAt: { $gte: startOfDay, $lte: endOfDay },
            },
          },
          { $count: "count" },
        ],
        Active: [{ $match: { isActive: true } }, { $count: "count" }],
        inActive: [{ $match: { isActive: false } }, { $count: "count" }],
      },
    },
    {
      $project: {
        newCount: { $ifNull: [{ $arrayElemAt: ["$newCount.count", 0] }, 0] },
        Active: { $ifNull: [{ $arrayElemAt: ["$Active.count", 0] }, 0] },
        inActive: { $ifNull: [{ $arrayElemAt: ["$inActive.count", 0] }, 0] },
      },
    },
  ]);

  return aggregationResults;
};

const findAll = async (parameter) => {
  return await membership
    .find(parameter)
    .collation({ locale: "en", strength: 2 });
};

module.exports = {
  createMembership,
  memberShipList,
  findOne,
  findOneAndUpdate,
  getMemberShipCountsByDistrict,
  findAll,
  getLatestDocument
};

//
