const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const capitalizeWords = (value) => {
  return value
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const StateSchema = new mongoose.Schema({
  stateName: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  stateCode: {
    type: String,
    trim: true,
  },
  countryId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_COUNTRY,
  },
  tenantId: {
    type: String,
    trim: true,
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

StateSchema.index(
  { stateName: 1, countryId: 1, tenantId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

StateSchema.index(
  { stateCode: 1, countryId: 1, tenantId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

module.exports = mongoose.model(
  CONSTANT.COLLECTION_STATE,
  StateSchema,
  CONSTANT.COLLECTION_STATE,
);
