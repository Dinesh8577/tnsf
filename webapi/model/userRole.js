const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");;

const UserRoleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  roleId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_ROLE,
  },
  stateId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_STATE,
  },
  districtId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_DISTRICT,
  },
  districtIds: [{
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_DISTRICT
  }],
  access: {
    type: [String],
    enum: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS ,CONSTANT.APPROVE_ACCESS],
    default: [CONSTANT.VIEW_ACCESS, CONSTANT.COMMON_ACCESS]
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    required: [true, CONSTANT.PLEASE_PROVIDE_CREATED_DATE],
    validate: {
      validator: validator.isDate,
      message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
    },
    default: Date.now(),
    immutable: true,
  },
  createdBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  updatedAt: {
    type: Date,
    required: [true, CONSTANT.PLEASE_PROVIDE_UPDATED_DATE],
    validate: {
      validator: validator.isDate,
      message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
    },
    default: Date.now(),
  },
  updatedBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
});

module.exports = mongoose.model(
  CONSTANT.COLLECTION_USER_ROLE,
  UserRoleSchema,
  CONSTANT.COLLECTION_USER_ROLE,
);
