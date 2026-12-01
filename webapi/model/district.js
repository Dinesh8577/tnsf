const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const capitalizeWords = (value) => {
  return value
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
};

const DistrictSchema = new mongoose.Schema({
  districtName: {
      type: String,
      trim:true,
      set: capitalizeWords,
  },
  districtCode: {
      type: String,
      trim:true
  },
  stateId: {
      type: mongoose.Types.ObjectId,
      ref: CONSTANT.COLLECTION_STATE,
      trim:true
    },
  tenantId: {
      type: String,
      trim:true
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

DistrictSchema.index(
  { districtName: 1, tenantId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);


module.exports = mongoose.model(CONSTANT.COLLECTION_DISTRICT, DistrictSchema, CONSTANT.COLLECTION_DISTRICT);