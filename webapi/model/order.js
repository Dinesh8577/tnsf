const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const CONSTANT = require("../utils/const");
// This is the dummy schema for Order collection, this is used for the purpose of product deletion.

const orderSchema = new Schema({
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
  quantity: { type: Number },
  orderStatus: {
    type: String,
  },
  totalAmount: { type: Number, required: true },
  paymentId: { type: Schema.Types.ObjectId, required: true },
  shippingAddressId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  stateId: { type: Schema.Types.ObjectId, required: true },
  tenantId: { type: String, required: true },
  isActive: {
    type: Boolean,
  },
});

module.exports = mongoose.model(
  CONSTANT.COLLECTION_ORDER,
  orderSchema,
  CONSTANT.COLLECTION_ORDER,
);
