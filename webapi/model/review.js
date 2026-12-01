const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const CONSTANT = require("../utils/const");
// This is the dummy schema for review collection, this is used for the purpose of product deletion.

const reviewSchema = new Schema({
  _id: { type: Schema.Types.ObjectId, required: true },
  userId: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: CONSTANT.COLLECTION_USERS,
  },
  productId: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: CONSTANT.COLLECTION_PRODUCT,
  },
  rating: { type: String, required: true },
  comment: { type: String, required: true },
  stateId: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: CONSTANT.COLLECTION_STATE,
  },
  tenantId: { type: String, required: true },
  isActive: {
    type: Boolean,
  },
});

module.exports = mongoose.model(
  CONSTANT.COLLECTION_REVIEW,
  reviewSchema,
  CONSTANT.COLLECTION_REVIEW,
);
