const stateRepository = require("../repository/stateRepository");
const districtRepository = require("../repository/districtRepository");
const userRoleRepository = require("../repository/userRoleRepository");
const userRepository = require("../repository/userRepository");
const roleRepository = require("../repository/roleRepository");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const validationMiddleware = require("../middleware/validator");
const { userValidates, updateUserValidate, createProfileResponseObject, createUserDetails, updateUserDetails,UserDetails} = require("../utils/helperMethods");
const { createUserSchema, updateUserSchema, updatePasswordSchema,updateProfileSchema } = require("../schemas/userSchema");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const listUsers = async (body, accessUser) => {
  const { stateId, page, limit, tenantId, districtIds,...search  } = body;
  const districtId = districtIds ? districtIds : accessUser?.districtIds?.map((district) => district?._id)
  let districts;
  let state;
  let districtIdsOfState;
  let userIdsOfTenant;
  let user;
  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const pageNo = Number(page) || 1;
  const pageLimit = Number(limit) || 1;
  const skip = (pageNo - 1) * pageLimit;

  if(districtId){
    districts = await districtRepository.findByIds(districtId)
    if(districts?.length === 0 && districtId.length !==0 ){
      throw new customError.NotFoundError(CONSTANT.DISTRICT_NOT_FOUND)
    }
  }

  if (stateId) {
    state = await stateRepository.findOne({ _id: stateId});
    if (!state) {
      throw new customError.NotFoundError(CONSTANT.STATE_NOT_FOUND);
    }
    districtIdsOfState = await districtRepository.findAllDistWithState({ stateId: new ObjectId(stateId)})
  }

  if(tenantId){
    if (tenantId && accessUser.roleId.role !== CONSTANT.SUPER_ADMIN_ROLE) {
      throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
    }
    if (accessUser.roleId.role === CONSTANT.SUPER_ADMIN_ROLE) {
      if (accessUser.userId.tenantId.tenantId !== tenantId) {
        throw new customError.BadRequestError(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU);
      } else {
        userIdsOfTenant = await userRepository.findAllUserWithinTenant({ tenantId: tenantId });
      }
    }
  }

  const id = {
    stateId: stateId,
    districtIds: districtId
  };

  userValidates(accessUser, state,districts, id, "list");
  
  if (accessUser.roleId.role === CONSTANT.SUPER_ADMIN_ROLE && tenantId) {
    user = await userRoleRepository.userList({
      ...body,
      userIdsOfTenant,
      skip,
      pageLimit,
      search
    });
  } else {
    user = await userRoleRepository.userList({
      ...body,
      districtIdsOfState,
      districtIds: districtId,
      skip,
      pageLimit,
      search
    });

  }

  user.userList.map((user) => (user.status = user.isActive));
  return user;
};

const createProfile = async (file, user) => {
  if (file.length === 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_IMAGE);
  }

  if (file.length > 1) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PROFILE_IMAGE);
  }

  const files = file[0];
  const { size, mimetype } = files;
  if (!process.env.IMAGE_FORMATS.includes(mimetype)) {
    throw new customError.BadRequestError(`${CONSTANT.INVALID_FILE_TYPE}`);
  }
  if (size > Number(process.env.PRODUCT_IMAGE_SIZE)) {
    throw new customError.BadRequestError(
      `${CONSTANT.IMAGES_UPLOAD_SIZE_LIMIT_EXCEED}`
    );
  }

  const existingProfile = await userRepository.getUserPicture(user.userId._id);

  if (existingProfile) {
    const updatedProfileDetails = {
      buffer: files.buffer,
      originalname: files.originalname,
      mimetype: files.mimetype,
      encoding: files.encoding,
      size: files.size,
      fieldname: files.fieldname,
      updatedAt: Date.now(),
      updatedBy: user.userId._id,
    };

    const updatedProfile = await userRepository.updateUserPicture(user.userId._id, updatedProfileDetails);
    return createProfileResponseObject(updatedProfile);
  } else {
    const profileDetails = {
      buffer: files.buffer,
      originalname: files.originalname,
      mimetype: files.mimetype,
      encoding: files.encoding,
      fieldname: files.fieldname,
      size: files.size,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      createdBy: user.userId._id,
      updatedBy: user.userId._id,
      userId: user.userId._id,
    };

    const newProfile = await userRepository.createUserPicture(profileDetails);
    return createProfileResponseObject(newProfile);
  }
};

const createUser = async (body, accessUser) => {
  const { stateId, districtIds } = body;
  let districts;
  let state;

  const error = validationMiddleware(createUserSchema, body);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (stateId) {
    state = await stateRepository.findOne({ _id: stateId, isActive: true });
    if (!state) {
      throw new customError.NotFoundError(CONSTANT.STATE_NOT_FOUND);
    }
  } 

  if(districtIds) {
    districts = await districtRepository.findByIds(districtIds);
    if (Array.isArray(districts) && districts.length === 0) {
      throw new customError.NotFoundError(CONSTANT.DISTRICT_NOT_FOUND);
    }
  }

  const roleData = await roleRepository.findOne({ _id: body.roleId, tenantId: accessUser.userId?.tenantId?.tenantId })
  if (!roleData) {
    throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
  }
  
  if (accessUser?.roleId?.role === CONSTANT.DISTRICT_ADMIN_ROLE &&
    (roleData.role === CONSTANT.STATE_ADMIN_ROLE || roleData.role === CONSTANT.STATE_MEMBER_ROLE)) {
      throw new customError.BadRequestError(CONSTANT.CREATE_ONLY_DISTRICT_USER);
  }
  
  if (accessUser?.roleId?.role === CONSTANT.STATE_MEMBER_ROLE) {
    if (![CONSTANT.STATE_MEMBER_ROLE, CONSTANT.DISTRICT_ADMIN_ROLE, CONSTANT.DISTRICT_MEMBER_ROLE].includes(roleData.role)) {
      throw new customError.BadRequestError(CONSTANT.CREATE_ONLY_STATE_MEMBER);
    }
  }

  if (accessUser?.roleId?.role === CONSTANT.DISTRICT_MEMBER_ROLE) {
    if ([CONSTANT.STATE_ADMIN_ROLE, CONSTANT.STATE_MEMBER_ROLE, CONSTANT.DISTRICT_ADMIN_ROLE].includes(roleData.role)) {
      throw new customError.BadRequestError(CONSTANT.CREATE_ONLY_DISTRICT_MEMBER);
    }
    if (roleData.role !== CONSTANT.DISTRICT_MEMBER_ROLE) {
      throw new customError.BadRequestError(CONSTANT.CREATE_ONLY_DISTRICT_MEMBER);
    }
  }
  const id = {
    stateId: stateId,
    districtIds: districtIds
  };

  userValidates(accessUser, state, districts, id, "create");

  if (
    roleData.role === CONSTANT.MEMBER_ROLE ||
    roleData.role === CONSTANT.SUPER_ADMIN_ROLE
  ) {
    throw new customError.BadRequestError(
      CONSTANT.CANT_CREATE_MEMBER_OR_SUPER_ADMIN
    );
  }
  if (
    (roleData.role === CONSTANT.DISTRICT_ADMIN_ROLE && body.stateId) ||
    (roleData.role === CONSTANT.DISTRICT_MEMBER_ROLE && body.stateId)
  ) {
    throw new customError.BadRequestError(
      CONSTANT.ONLY_STATE_ADMIN_AND_MEMBER
    );
  }
  const userData = createUserDetails(body, accessUser);
  const user = await userRepository.createUserWithAll(userData);
  return user;
};

const updateUser = async (parameter) => {
  const { body, accessUser, id,} = parameter;
  const error = validationMiddleware(updateUserSchema, body);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (body.roleId) {
    const roleData = await roleRepository.findOne({
      _id: new ObjectId(body.roleId),
      tenantId: accessUser.userId?.tenantId?.tenantId,
    });
      if (!roleData) {
        throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
     }
  }
  const user = await userRepository.findUserWithAllDetails({ _id: new ObjectId(id) });
  updateUserValidate(accessUser, user);
  const userData = updateUserDetails(body, accessUser);
  const updatedUser = await userRepository.findOneAndUpdate({ _id: new ObjectId(id), ...userData });
  
  const userRole = 
  {
     userId: new ObjectId(id), 
     roleId: userData.roleId, 
     updatedBy: accessUser?.userId?._id, 
     districtIds: userData.districtIds,
     access: userData.access,
     updatedAt: Date.now() 
  }
  const {stateId, districtIds, roleId} = body;
  const roleData = await roleRepository.findOne({ _id: roleId, tenantId: accessUser.userId?.tenantId?.tenantId }); //dropdown

  if (!roleData) throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);

  if (accessUser?.roleId?.role === CONSTANT.DISTRICT_ADMIN_ROLE) {
    if ([CONSTANT.STATE_ADMIN_ROLE, CONSTANT.STATE_MEMBER_ROLE].includes(roleData.role)) {
      throw new customError.BadRequestError(CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_DISTRICT);
    }
  }
  
  if(accessUser?.roleId?.role === CONSTANT.STATE_MEMBER_ROLE && 
       [CONSTANT.STATE_ADMIN_ROLE].includes(roleData.role)) { 
      throw new customError.BadRequestError(CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_STATE);
  }

  if(accessUser?.roleId?.role === CONSTANT.DISTRICT_MEMBER_ROLE && 
       [CONSTANT.STATE_ADMIN_ROLE, CONSTANT.DISTRICT_ADMIN_ROLE, CONSTANT.STATE_MEMBER_ROLE].includes(roleData.role)) { 
      throw new customError.BadRequestError(CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_STATE);
  }

  if(userData.roleId){
    const roleData = await roleRepository.findOne({ _id: userData.roleId, tenantId: accessUser.userId?.tenantId?.tenantId })
    if (!roleData) {
      throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
    }else if((roleData.role === CONSTANT.STATE_ADMIN_ROLE || roleData.role=== CONSTANT.STATE_MEMBER_ROLE) && !stateId){
      throw new customError.BadRequestError(`${CONSTANT.STATE_ID_REQUIRED} or role is miss matched`);
    }else if((roleData.role === CONSTANT.DISTRICT_ADMIN_ROLE || roleData.role=== CONSTANT.DISTRICT_MEMBER_ROLE) && !districtIds && districtIds.length !== 0){
      throw new customError.BadRequestError(`${CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED} or role is miss matched`);
    }
  }
  if(stateId){
    userRole.stateId = body.stateId;
  }else{
    userRole.stateId = null;
  }  
  await userRoleRepository.findUserAndUpdate(userRole);
  return updatedUser;
};

const listMembers = async (body, accessUser) => {
  const { page, limit, ...filter } = body;
  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const pageNo = Number(page) || 1;
  const pageLimit = Number(limit) || 1;
  const skip = (pageNo - 1) * pageLimit;
  const memberRole = await roleRepository.findOne({
    roleName: CONSTANT.MEMBER_ROLE_NAME,
    tenantId: accessUser.userId?.tenantId?.tenantId,
  });
  if (!memberRole) {
    throw new customError.NotFoundError(
      `Member ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const list = await userRoleRepository.listMembers(
    {
      id: memberRole._id,
      ...filter,
    },
    skip,
    pageLimit
  );
  return list;
};

const deleteUser = async (params, user) => {
  const { id } = params;
  const userDetails = await userRoleRepository.findUserRoleWithUserDetails({ userId: id });

  if (!userDetails) {
    throw new customError.BadRequestError(CONSTANT.USER_NOT_FOUND);
  }

  if (id.toString() === user.userId._id.toString()) {
    throw new customError.BadRequestError(CONSTANT.CANNOT_DEACTIVATE_SELF);
  }

  // if (
  //   [CONSTANT.DISTRICT_ADMIN_ROLE, CONSTANT.DISTRICT_MEMBER_ROLE, CONSTANT.DISTRICT_MEMBER_ROLE_NAME].includes(user.roleId.role) &&
  //   [CONSTANT.STATE_ADMIN_ROLE, CONSTANT.STATE_MEMBER_ROLE, CONSTANT.STATE_MEMBER_ROLE_NAME].includes(userDetails.roleId.role)
  // ) {
  //   throw new customError.BadRequestError(CONSTANT.CANNOT_DELETE_USER);
  // }


  if (userDetails.roleId.role === CONSTANT.SUPER_ADMIN_ROLE) {
    throw new customError.BadRequestError(CONSTANT.CANNOT_DELETE_USER);
  }

  const newActiveStatus = !userDetails.userId.isActive;

  const parameter = {
    _id: id,
    isActive: newActiveStatus,
    updatedBy: user.userId._id,
    updatedAt: new Date(),
  };
  if (user.roleId.role === CONSTANT.STATE_ADMIN_ROLE) {
    if (
      [CONSTANT.STATE_ADMIN_ROLE, CONSTANT.DISTRICT_ADMIN_ROLE, CONSTANT.STATE_MEMBER_ROLE, CONSTANT.STATE_MEMBER_ROLE_NAME,
       CONSTANT.DISTRICT_MEMBER_ROLE, CONSTANT.DISTRICT_MEMBER_ROLE_NAME].includes(userDetails.roleId.role)
    ) {

      await userRepository.findOneAndUpdate(parameter);
      const message = !newActiveStatus
      ? `${CONSTANT.USER} ${CONSTANT.DELETED_SUCCESSFULLY}` 
      : `${CONSTANT.USER_ACTIVATED_SUCCESS}`;
      return { message, userDetails: UserDetails(userDetails) };
    }
  }
  if (user.roleId.role === CONSTANT.SUPER_ADMIN_ROLE) {
    await userRepository.findOneAndUpdate(parameter);
    const message = !newActiveStatus
      ? `${CONSTANT.USER} ${CONSTANT.DELETED_SUCCESSFULLY}`
      : CONSTANT.USER_ACTIVATED_SUCCESS;
    return { message, userDetails: UserDetails(userDetails) };
  }
  await userRepository.findOneAndUpdate(parameter);
  const message = !newActiveStatus
    ?  `${CONSTANT.USER} ${CONSTANT.DELETED_SUCCESSFULLY}`
    : CONSTANT.USER_ACTIVATED_SUCCESS;
  return { message, userDetails: UserDetails(userDetails) };
};

const updatePassword = async (body, accessUser) => {
  
  const { error } = updatePasswordSchema.validate(body);
  if (error) {
    throw new customError.BadRequestError(error.message);
  }
  
  const { oldPassword, newPassword } = body;
  
  if (oldPassword === newPassword) {
    throw new customError.BadRequestError(CONSTANT.SAME_PASSWORD_ERROR);
  }

  const user = await userRepository.findOne({ _id: accessUser.userId._id });
  if (!user) {
    throw new customError.NotFoundError(CONSTANT.USER_NOT_FOUND);
  }
  
  const isPasswordValid = await user.comparePassword(oldPassword);
  if (!isPasswordValid) {
    throw new customError.UnauthenticatedError(CONSTANT.INCORRECT_PASSWORD);
  }
  
  user.password = newPassword;
  user.updatedBy = accessUser.userId._id;
  user.updatedAt = Date.now();
  
  await user.save();
  
  return { message: CONSTANT.PASSWORD_UPDATED_SUCCESS };
};

const showProfile = async (accessUser) => {
    const userProfileDetails = userRoleRepository.userProfile(accessUser.userId._id)
   return userProfileDetails
}

const updateProfile = async (accessUser, body) => {
  const error = validationMiddleware(updateProfileSchema, body);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const updatedProfile = await userRepository.findOneAndUpdate({
    _id:accessUser.userId._id, 
    ...body,
    updatedAt:new Date(),
    updatedBy:accessUser.userId._id,
  });
  return updatedProfile;
};


module.exports = {
  listUsers,
  createUser,
  createProfile,
  updateUser,
  listMembers,
  deleteUser,
  showProfile,
  updatePassword,
  updateProfile
};

