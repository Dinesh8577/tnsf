const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const RoleSchema = new mongoose.Schema({
  role: {
    type: String
  },
  roleName: {
    type: String
  },
  tenantId: {
    type: String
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
  createdBy:{
    type: mongoose.Types.ObjectId,
    ref:CONSTANT.COLLECTION_USERS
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
  updatedBy:{
    type: mongoose.Types.ObjectId,
    ref:CONSTANT.COLLECTION_USERS
  },
});


module.exports = mongoose.model(
  CONSTANT.COLLECTION_ROLE,
  RoleSchema,
  CONSTANT.COLLECTION_ROLE
);
