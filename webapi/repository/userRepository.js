const User = require('../model/user')
const userRole = require("../model/userRole");
const userAddress = require('../model/userAddress');
const profileImage = require('../model/profileImage');

const findOne = async (parameter) => {
  return await User.findOne(parameter).collation({ locale: "en", strength: 2 })
}
const findAll = async (parameter) => {
  return await User.find(parameter);
};
const createUser = async (userDetails) => {
  return await User.create(userDetails)
}

const createUserPicture = async (userDetails) => {
  return await profileImage.create(userDetails)
}

const updateUserPicture = async (userId, updatedDetails) => {
  return await profileImage.findOneAndUpdate(
    { userId },
    { $set: updatedDetails },
    { new: true }
  );
};

const getUserPicture = async (userId) => {
 
    const userPicture = await profileImage.findOne({ userId });
    return userPicture;
};

const findUserProfileDetails = async (id) =>{
  return await profileImage.findOne(id);
}

const updateUser = async (id) => {
  return await User.findOne(id).select('-password')
}

const pagination = async ({ skip, limit }) => {
  return await User.find({ isDeleted: false }).skip(skip).limit(limit).select('-isDeleted -password -blackListExpiry -loginFailedCount -isBlackList')
}

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await User
    .findOneAndUpdate({ _id: parameter._id }, parameter, {
      new: true,
      runValidators: true,
    })
    .collation({ locale: "en", strength: 2 });
}

const findUserWithAllDetails = async (parameter) => {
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
        from: "state",
        localField: "userRoleDetails.stateId",
        foreignField: "_id",
        as: "stateDetails",
      },
    },
    {
      $unwind: {
        path: "$stateDetails",          
        preserveNullAndEmptyArrays: true, 
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "userRoleDetails.districtId", 
        foreignField: "_id",
        as: "districtDetails",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "userRoleDetails.districtIds",
        foreignField: "_id",
        as: "districtList"
      }
    },
    {
      $unwind: {
        path: "$districtDetails",          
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
        userAddressId:1,
        updatedAt:1,
        userRoleId: { 
          _id:"$userRoleDetails._id",
          userId: "$_id",
          roleId: "$roleDetails",
          stateId: "$stateDetails",
          districtId: "$districtDetails",
          districtIds: "$districtList",
          access: "$userRoleDetails.access",
         },
         tenantId:"$tenantDetails"
         
        },
    },
  ]);
  return data[0]
};


const createUserWithAll = async (payload)=> {
  let user;
  let userRoles;
  try {
    user = await User.create(payload.userData);
    if (user) {      
      payload.roleData.userId=user._id
      payload.roleData.createdBy = payload.roleData.createdBy ?? user._id
      userRoles = await userRole.create(payload.roleData);
      if (userRoles) {
        payload.addressData.userId=user._id
        payload.addressData.createdBy = payload.addressData.createdBy ?? user._id
        await userAddress.create(payload.addressData);
      }
      return user;
    }
  } catch (error) {
    if (user) {
      await User.deleteOne({ _id: user._id });
    }
    if (userRoles) {
      await userRole.deleteOne({ _id: userRoles._id });
    }
    throw error;
  }
}

const findAllUserWithinTenant=async(parameter)=>{
    const result =await User.aggregate([
      { $match: parameter },
      { $group: { _id: null, ids: { $push: "$_id" } } }, 
      { $project: { _id: 0, ids: 1 } } 
    ])
    return result.length ? result[0].ids : [];
}
module.exports = { findOne, createUser, updateUser, pagination, findOneAndUpdate, 
  findUserWithAllDetails, findAll, createUserWithAll, createUserPicture, updateUserPicture, findUserProfileDetails, getUserPicture,findAllUserWithinTenant}