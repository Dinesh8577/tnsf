const ThulirModel = require('../model/thulirForm');

const createThulir = async (thulirData) => {
  return await ThulirModel.create(thulirData);
};
const findOneAndUpdate = async(parameter)=>{
  return await ThulirModel.findOneAndUpdate(
    {_id:parameter._id},parameter.body, {new: true,runValidators:true }).collation({ locale: "en", strength: 2 });
}
const findOne = async(parameter)=>{
  return await ThulirModel.findOne(parameter).collation({ locale: "en", strength: 2 })
}

const getLatestDocument = async (parameter) => {
  return await ThulirModel.findOne(parameter).sort({ _id: -1 })
};
const getThulirMembersList = async (params, skip, pageLimit) => {
  const matchStage = {
    tenantId: params.tenantId,
    district: params.districts ? params.districts : params.district,
    ...(params?.email && { email: { $regex: new RegExp(params.email.trim(), "i") } }),
    ...(params?.uniqueId && { uniqueId: { $regex: new RegExp(params.uniqueId.trim(), "i") } }),
    ...(params?.district && { district: { $regex: new RegExp(params.district.trim(), "i") } }),
    ...(params?.city && { city: { $regex: new RegExp(params.city.trim(), "i") } }),
    ...(params?.registrationNumber && { registrationNumber: Number(params.registrationNumber) }),
    ...(params?.state && { state: { $regex: new RegExp(params.state.trim(), "i") } }),
    ...(params?.schoolName && { schoolName: { $regex: new RegExp(params.schoolName.trim(), "i") } }),
  };

  const query = [
    { $match: matchStage },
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
          $trim: {
            input: {
              $concat: [
                { $ifNull: ["$updatedByDetails.firstName", ""] },
                " ",
                { $ifNull: ["$updatedByDetails.lastName", ""] },
              ],
            },
          },
        },
      },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $facet: {
        paginationResults: [
          { $skip: skip ?? 0 },
          { $limit: pageLimit ?? 10 },
          {
            $project: {
              _id: 1,
              email: 1,
              district: 1,
              city: 1,
              schoolName: 1,
              schoolType: 1,
              homeLocation: 1,
              homeName: 1,
              registrationNumber: 1,
              registrationDate: 1,
              address: 1,
              guideTeacher: 1,
              childCoordinatorName: 1,
              districtCoordinatorName: 1,
              isActive: 1,
              razorpayPaymentId: 1,
              razorpayOrderId: 1,
              paymentStatus: 1,
              updatedBy: 1,
              registrationData: 1,
              updatedAt: 1,
              paymentReferenceId: 1,
              uniqueId: 1
            },
          },
        ],
        totalCount: [{ $count: "count" }],
      },
    },
    {
      $project: {
        paginatedResults: "$paginationResults",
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

  const result = await ThulirModel.aggregate(query);
  return result[0];
};
const getThulirMembersCountByStatus = async(parameter)=>{
  const now = new Date();
  const past24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const query = [
    { $match: {...parameter} },
  
    {
      $facet: {
        activeCount: [
          { $match: { isActive: true } },
          { $count: "count" }
        ],
        inactiveCount: [
          { $match: { isActive: false } },
          { $count: "count" }
        ],
        newUserCount: [
          { $match: { createdAt: { $gte: past24Hours } } },
          { $count: "count" }
        ]
      }
    },
    {
      $project: {
        active: { $ifNull: [{ $arrayElemAt: ["$activeCount.count", 0] }, 0] },
        inactive: { $ifNull: [{ $arrayElemAt: ["$inactiveCount.count", 0] }, 0] },
        newUser: { $ifNull: [{ $arrayElemAt: ["$newUserCount.count", 0] }, 0] }
      }
    },
    {
      $project: {
        counts: {
          $cond: {
            if: {
              $eq: [
                { $add: ["$active", "$inactive", "$newUser"] },
                0
              ]
            },
            then: [],
            else: [
              { status: "New", count: "$newUser" },
              { status: "Active", count: "$active" },
              { status: "InActive", count: "$inactive" },
            ]
          }
        }
      }
    }
  ];
  const result = await ThulirModel.aggregate(query);
  return result[0].counts;
}

const getThulirMembersDetailsByStatus = async (parameter) => {
  const now = new Date();
  const past24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);


  const projectionFields = {
    _id: 1,
    email: 1,
    district: 1,
    city: 1,
    schoolName: 1,
    schoolType: 1,
    homeLocation: 1,
    homeName: 1,
    registrationNumber: 1,
    registrationDate: 1,
    address: 1,
    guideTeacher: 1,
    childCoordinatorName: 1,
    districtCoordinatorName: 1,
    isActive: 1,
    razorpayPaymentId: 1,
    razorpayOrderId: 1,
    paymentStatus: 1,
    createdBy: 1,
    registrationData: 1,
    uniqueId: 1,
    updatedBy: 1,
    updatedAt: 1
  };

  const query = [
    { $match: {...parameter} },

    {
      $facet: {
        activeUsers: [
          { $match: { isActive: true } },
          { $project: projectionFields }
        ],
        inactiveUsers: [
          { $match: { isActive: false } },
          { $project: projectionFields }
        ],
        newUsers: [
          { $match: { createdAt: { $gte: past24Hours } } },
          { $project: projectionFields }
        ]
      }
    },
    {
      $project: {
        count: {
          $cond: {
            if: {
              $and: [
                { $eq: [{ $size: "$activeUsers" }, 0] },
                { $eq: [{ $size: "$inactiveUsers" }, 0] },
                { $eq: [{ $size: "$newUsers" }, 0] }
              ]
            },
            then: [],
            else: [{
              status: "Active",
              count: { $size: "$activeUsers" },
              ThulirMembers: "$activeUsers"
            },
            {
              status: "Inactive",
              count: { $size: "$inactiveUsers" },
              ThulirMembers: "$inactiveUsers"
            },
            {
              status: "New",
              count: { $size: "$newUsers" },
              ThulirMembers: "$newUsers"
            }]
          }
        }
      }
    },
    {
      $project: {
        count: "$count"
      }
    }
  ];
  const result = await ThulirModel.aggregate(query);
  return result[0].count;
}

module.exports = { 
  createThulir,
  findOneAndUpdate,
  findOne,
  getThulirMembersList,
  getThulirMembersCountByStatus,
  getThulirMembersDetailsByStatus,
  getLatestDocument
};
