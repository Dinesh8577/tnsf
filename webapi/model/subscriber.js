const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const subscriberSchema = new mongoose.Schema({
  subscriptionId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_SUBSCRIPTION,
  },
  firstName: {
    type: String,
  },
  lastName: {
    type: String,
  },
  email: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_EMAIL],
    validate: {
      validator: validator.isEmail,
      message: CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    },
  },
  phoneNumber: {
    type: String,
    trim: true,
  },
  gender: {
    type: String,
    enum: {
      values: [CONSTANT.MALE, CONSTANT.FEMALE, CONSTANT.TRANSGENDER],
      message: `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    },
  },
  address: {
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
  postalCode: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  stateId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_STATE,
  },
  tenantId: {
    type: String,
  },
  subUniqueId: {
    type: String,
    immutable: true,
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
  CONSTANT.COLLECTION_SUBSCRIBER,
  subscriberSchema,
  CONSTANT.COLLECTION_SUBSCRIBER,
);
