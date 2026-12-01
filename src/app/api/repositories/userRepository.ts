import User from "../models/User";

const findOne = async (parameter: any) => {
  return await User.findOne(parameter).collation({ locale: "en", strength: 2 })
}
const findUserWithAllDetails = async (parameter: any) => {
const data= await User.aggregate([
    { $match: parameter },
    {
      $lookup: {
        from: "userRole",
        localField: "_id",
        foreignField: "userId",
        as: "userRoleDetails",
      },
    },
    {
      $unwind: {
        path: "$userRoleDetails",          
        preserveNullAndEmptyArrays: true, 
      },
    },
    {
      $lookup: {
        from: "role",
        localField: "userRoleDetails.roleId",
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
        from: "tenant", 
        localField: "tenantId", 
        foreignField: "tenantId",
        as: "tenantDetails",
      },
    },
    {
      $unwind: {
        path: "$tenantDetails",          
        preserveNullAndEmptyArrays: true, 
      },
    },
    {
      $project: {
        _id: 1,
        email: 1,
        firstName: 1,
        lastName:1,
        gender: 1,
        dateOfBirth: 1,
        phoneNumber: 1,
        contactNumber: 1,
        isActive:1,
        isPasswordUpdated:1,
        isBlackList: 1,
        loginFailedCount: 1,
        blackListExpiry: 11,
        updatedAt:1,
        userRoleId: { 
          _id:"$userRoleDetails._id",
          userId: "$_id",
          roleId: "$roleDetails",
          access: "$userRoleDetails.access",
         },
         tenantId:"$tenantDetails"
         
        },
    },
  ]);
  return data[0]
};

export { findOne, findUserWithAllDetails };