const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const role = require("../model/role");
const user = require("../model/user");
const UserRole = require("../model/userRole");
const state = require("../model/state");
const district = require("../model/district");
const tenant = require("../model/tenant");

const findOne = async (parameter) => {
  return await UserRole.findOne(parameter);
};

const findAll = async (parameter) => {
  return await UserRole.find(parameter);
};
const createUserRole = async (UserRoleDetails) => {
  return await UserRole.create(UserRoleDetails);
};

const updateUserRole = async (id) => {
  return await UserRole.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await UserRole.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

const findUserAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await UserRole.findOneAndUpdate(
    { userId: parameter.userId },
    parameter,
    {
      new: true,
      runValidators: true,
    }
  ).collation({ locale: "en", strength: 2 });
};

const userRoleWithRole = async (parameter) => {
  return await UserRole.findOne(parameter).populate([
    { path: "roleId", model: role },
  ]);
};
const userList = async (parameter) => {
  const { search } =  parameter;

  let searchCriteria;
  if (parameter.stateId) {
    searchCriteria = {
      $or: [
        { stateId: new ObjectId(parameter.stateId) },
        { districtId: { $in: parameter.districtIdsOfState } },
      ],
    };
  }
  if (parameter.districtId) {
    searchCriteria = {
      districtIds: { $in:  [new ObjectId(parameter.districtId)] },
    };
  }
  if (!parameter.districtId && !parameter.stateId && parameter.districtIds && Array.isArray(parameter.districtIds) && parameter.districtIds.length > 0) {
    searchCriteria = {
      districtIds : { $in: parameter.districtIds}
    }
  }
  if (parameter.tenantId) {
    searchCriteria = {
      userId: { $in: parameter.userIdsOfTenant }
    };
  }
  
  const allowedSortFields = {
    firstName: "userDetails.firstName",
    lastName: "userDetails.lastName",
    email: "userDetails.email",
    roleName: "roleName",
    phoneNumber: "userDetails.phoneNumber"
  };

  let nameMatch = {};
  const fullName = search?.name ? search.name.trim() : null;

  if (fullName) {
    const nameParts = fullName.split(" ").filter(Boolean);
  
    if (nameParts.length === 1) {
      const name = nameParts[0];
      nameMatch = {
        $or: [
          { [allowedSortFields.firstName]: { $regex: new RegExp(name, "i") } },
          { [allowedSortFields.lastName]: { $regex: new RegExp(name, "i") } }
        ]
      };
    } else {
      const regexList = nameParts.map(part => ({
        $or: [
          { [allowedSortFields.firstName]: { $regex: new RegExp(part, "i") } },
          { [allowedSortFields.lastName]: { $regex: new RegExp(part, "i") } }
        ]
      }));
  
      nameMatch = {
        $and: regexList
      };
    }
  }

  

  const sortBy = allowedSortFields[parameter.sortBy] || "userDetails.firstName";
  const sortOrder = parameter.sortOrder === "desc" ? -1 : 1;

  const aggregationPipeline = [
    {
      $match: {
        ...searchCriteria,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "user",
        localField: "userId",
        foreignField: "_id",
        as: "userDetails",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "districtIds",
        foreignField: "_id",
        as: "districtList"
      }
    },
    {
      $unwind: "$userDetails",
    },
    {
      $lookup: {
        from: "state",
        let: { stateId: "$stateId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$stateId"] } } },
          { $project: { 
            _id: 1, 
            stateName: 1 } },
        ],
        as: "stateDetails",
      },
    },
    {
      $lookup: {
        from: "district",
        let: { districtId: "$districtId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtId"] } } },
          { $project: { _id: 1, districtName: 1, stateId: 1 } },
        ],
        as: "districtDetails",
      },
    },
    {
      $lookup: {
        from: "state",
        let: {
          districtStateId: { $arrayElemAt: ["$districtDetails.stateId", 0] },
        },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtStateId"] } } },
          { $project: { _id: 1, stateName: 1 } },
        ],
        as: "districtStateDetails",
      },
    },
    {
      $match:{
        ...nameMatch,
        ...(search?.email && {
          [allowedSortFields.email]: {
            $regex: new RegExp(search.email.toString().trim(), "i")
          }
        }),
        ...(search?.phoneNumber && {
          [allowedSortFields.phoneNumber]: {
            $regex: new RegExp(search.phoneNumber.toString().trim(), "i") 
          }
        }),
        
      }
    },
    {
      $lookup: {
        from: "role",
        localField: "roleId",
        foreignField: "_id",
        as: "roleDetails",
      },
    },
    {
      $unwind: {
        path: "$roleDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $addFields: {
        stateNameFromUser: { $arrayElemAt: ["$stateDetails.stateName", 0] },
        stateIdFromUser: { $arrayElemAt: ["$stateDetails._id", 0] },
        stateNameFromDistrict: {$arrayElemAt: ["$districtStateDetails.stateName", 0],},
        stateIdFromDistrict: { $arrayElemAt: ["$districtStateDetails._id", 0] },
        districtName: { $arrayElemAt: ["$districtDetails.districtName", 0] },
        roleName: { $ifNull: ["$roleDetails.roleName", null] },
        access: "$access",
      },
    },
    {
      $project: {
        _id: 1,
        "userDetails._id": 1,
        "userDetails.firstName": 1,
        "userDetails.lastName": 1,
        "userDetails.name":{$concat: ["$userDetails.firstName", " ", "$userDetails.lastName"]},
        "userDetails.email": 1,
        "userDetails.dateOfBirth": 1,
        "userDetails.gender": 1,
        "userDetails.phoneNumber": 1,
        "userDetails.contactNumber": 1,
        "userDetails.isActive": 1,
        "userDetails.createdAt": 1,
        "districtList":1,
        stateNameFromUser: 1,
        stateIdFromUser: 1,
        stateNameFromDistrict: 1,
        stateIdFromDistrict:1,
        districtName: 1,
        roleName: 1,
        access: 1,
      },
    },
    {
      $sort: {
        [sortBy]: sortOrder,
      },
    },
    {
      $facet: {
        paginatedResults: [
          { $skip: parameter.skip },
          { $limit: parameter.pageLimit },
        ],
        totalCount: [{ $count: "count" }],
      },
    },
  ];

 const result = await UserRole.aggregate(aggregationPipeline);
  const paginatedResults = result[0]?.paginatedResults || [];
  const totalCount = result[0]?.totalCount[0]?.count || 0;

  return {
    userList: paginatedResults.map((user) => ({
      ...user.userDetails,
      stateName: user.stateNameFromUser || user.stateNameFromDistrict || undefined,
      stateId: user.stateIdFromUser || user.stateIdFromDistrict || undefined,
      districtName: user.districtName || undefined,
      districtIds: user?.districtList?.map((district) => ({id: district?._id, districtName: district.districtName})),
      access: user.access,
      roleName: user.roleName || undefined,
    })),
    userCount: totalCount,
  };
};

const findUserRoleWithUserDetails = async (parameter) => {
  const userRoleData = await UserRole.findOne(parameter).populate([
    {
      path: "roleId",
      model: role,
    },
    {
      path: "stateId",
      model: state,
    },
    {
      path: "districtId",
      model: district,
    },
    {
      path: "userId",
      model: user,
      populate: [
        {
          path: "tenantId",
          localField: "tenantId",
          foreignField: "tenantId",
          model: tenant,
        },
      ],
    },
    {
      path: "districtIds",
      model: district
    }
  ]);
  return userRoleData;
};

const listMembers = async (parameter, skip, pageLimit) => {
  const aggregationPipeline = [
    {
      $match: {
        roleId: parameter.id,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "user",
        localField: "userId",
        foreignField: "_id",
        as: "userDetails",
      },
    },
    {
      $unwind: "$userDetails",
    },
    {
      $match: {
        "userDetails.lastName": {
          $regex: String((parameter?.lastName || "").trim()),
          $options: "i",
        },
        "userDetails.firstName": {
          $regex: String((parameter?.firstName || "").trim()),
          $options: "i",
        },
        "userDetails.email": {
          $regex: String((parameter?.email || "").trim()),
          $options: "i",
        },
        "userDetails.phoneNumber": {
          $regex: String((parameter?.phoneNumber || "").trim()),
          $options: "i",
        },
      },
    },
    {
      $lookup: {
        from: "role",
        localField: "roleId",
        foreignField: "_id",
        as: "roleDetails",
      },
    },
    {
      $unwind: {
        path: "$roleDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: "$userDetails._id",
        email: "$userDetails.email",
        firstName: "$userDetails.firstName",
        lastName: "$userDetails.lastName",
        gender: "$userDetails.gender",
        dateOfBirth: "$userDetails.dateOfBirth",
        phoneNumber: "$userDetails.phoneNumber",
        contactNumber: "$userDetails.contactNumber",
        isActive: "$userDetails.isActive",
        createdAt: "$userDetails.createdAt",
        roleName: "$roleDetails.roleName",
      },
    },
    {
      $facet: {
        paginatedResults: [{ $skip: skip }, { $limit: pageLimit }],
        totalCount: [{ $count: "count" }],
      },
    },
    {
      $project: {
        paginatedResults: 1,
        totalCount: {
          $cond: {
            if: { $eq: [{ $size: "$paginatedResults" }, 0] },
            then: 0,
            else: { $arrayElemAt: ["$totalCount.count", 0] },
          },
        },
      },
    },
  ];
  const result = await UserRole.aggregate(aggregationPipeline);
  return result[0];
};

const userProfile = async (id) => {
  const aggregationPipeline = [
    {
      $match: {
        userId: id,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "user",
        localField: "userId",
        foreignField: "_id",
        as: "userDetails",
      },
    },
    {
      $unwind: "$userDetails",
    },
    {
      $lookup: {
        from: "state",
        let: { stateId: "$stateId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$stateId"] } } },
          { $project: { _id: 0, stateName: 1 } },
        ],
        as: "stateDetails",
      },
    },
    {
      $lookup: {
        from: "district",
        let: { districtId: "$districtId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtId"] } } },
          { $project: { _id: 0, districtName: 1, stateId: 1 } },
        ],
        as: "districtDetails",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "districtIds",
        foreignField: "_id",
        as: "districtList"
      }
    },
    {
      $lookup: {
        from: "state",
        let: {
          districtStateId: { $arrayElemAt: ["$districtDetails.stateId", 0] },
        },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtStateId"] } } },
          { $project: { _id: 0, stateName: 1 } },
        ],
        as: "districtStateDetails",
      },
    },
    {
      $lookup: {
        from: "role",
        localField: "roleId",
        foreignField: "_id",
        as: "roleDetails",
      },
    },
    {
      $unwind: {
        path: "$roleDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "profileImage",
        let: { userId: "$userId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$userId", "$$userId"] } } },
          { $project: { _id: 0, originalname: 1, buffer: 1, mimetype: 1 } },
        ],
        as: "userImage",
      },
    },
    {
      $project: {
        _id: "$userDetails._id",
        email: "$userDetails.email",
        firstName: "$userDetails.firstName",
        lastName: "$userDetails.lastName",
        gender: "$userDetails.gender",
        dateOfBirth: "$userDetails.dateOfBirth",
        phoneNumber: "$userDetails.phoneNumber",
        contactNumber: "$userDetails.contactNumber",
        districtList: "$districtList",
        stateName: {
          $ifNull: [
            { $arrayElemAt: ["$stateDetails.stateName", 0] },
            { $arrayElemAt: ["$districtStateDetails.stateName", 0] }
          ]
        },
        districtName: { $arrayElemAt: ["$districtDetails.districtName", 0] },
        roleName: "$roleDetails.roleName",
        profileImage: {
          $ifNull: [
            {
              $cond: {
                if: { $isArray: "$userImage.buffer" },
                then: {
                  buffer: { $arrayElemAt: ["$userImage.buffer", 0] },
                  mimetype: { $arrayElemAt: ["$userImage.mimetype", 0] }
                },
                else: null
              }
            },
            { buffer: "", mimetype: "" }
          ]
        }
      },
    },

  ]
  const result = await UserRole.aggregate(aggregationPipeline);
  return {...result[0],districtList: result[0]?.districtList?.map((i) => ({_id: i._id, districtName: i.districtName,state}))}
}

module.exports = {
  findOne,
  findAll,
  createUserRole,
  updateUserRole,
  findOneAndUpdate,
  userRoleWithRole,
  userList,
  findUserRoleWithUserDetails,
  findUserAndUpdate,
  listMembers,
  userProfile
};
