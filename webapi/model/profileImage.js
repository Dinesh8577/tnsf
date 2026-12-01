const mongoose = require("mongoose");
const CONSTANT = require("../utils/const");
const validator = require("validator");

const profileImageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Types.ObjectId,
    unique: true,
    ref: CONSTANT.COLLECTION_USERS,
    required: true,
  },
  fieldname: { type: String },
  originalname: { type: String },
  encoding: { type: String },
  mimetype: { type: String, required: true },
  buffer: { type: Buffer, required: true },
  size: { type: Number, required: true },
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
  CONSTANT.COLLECTION_PROFILE_IMAGE,
  profileImageSchema,
  CONSTANT.COLLECTION_PROFILE_IMAGE,
);
