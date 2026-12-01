const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const capitalizeWords = (value) => {
  return value
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const ProductSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  description: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  price: {
    type: Number,
  },
  stockQuantity: {
    type: Number,
  },
  language: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  type: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_CATEGORY,
  },
  subFrequency: {
    type: String,
    enum: {
      values: [CONSTANT.MONTHLY, CONSTANT.WEEKLY, CONSTANT.YEARLY],
      message: `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    },
  },
  isAvailable: {
    type: Boolean,
  },
  ageGroup: {
    type: String,
    trim: true,
  },
  categoryId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_CATEGORY,
  },
  productId:{
    type: Number,
    trim: true,
    default: null,
  },
  isbn: {
    type: String,
    trim: true,
  },
  author: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  publisher: {
    type: String,
    trim: true,
    set: capitalizeWords,
  },
  publishedDate: {
    type: Date,
    validate: {
      validator: validator.isDate,
      message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
    },
  },
  stateId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_STATE,
    trim: true,
  },
  tenantId: {
    type: String,
    trim: true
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

ProductSchema.index(
  { title: 1, type: 1, stateId: 1, category: 1, tenantId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

module.exports = mongoose.model(
  CONSTANT.COLLECTION_PRODUCT,
  ProductSchema,
  CONSTANT.COLLECTION_PRODUCT,
);
