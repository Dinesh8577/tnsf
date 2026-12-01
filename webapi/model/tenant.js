const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const TenantSchema = new mongoose.Schema({
  tenantId: {
    type: String,
  },
  email: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_EMAIL],
    validate: {
      validator: validator.isEmail,
      message: CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    },
    immutable: true,
  },
  streetAddress: {
    type: String,
    trim: true,
  },
  country: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    trim: true,
  },
  zipcode: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_DESCRIPTION],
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
  CONSTANT.COLLECTION_TENANT,
  TenantSchema,
  CONSTANT.COLLECTION_TENANT,
);
