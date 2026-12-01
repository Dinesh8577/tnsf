const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const CONSTANT = require("../utils/const");
// This is the dummy schema for OrderItem collection, this is used for the purpose of product deletion.

const orderItemSchema = new Schema({
  _id: { type: Schema.Types.ObjectId, required: true },
  orderId: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: CONSTANT.COLLECTION_ORDER,
  },
  productId: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: CONSTANT.COLLECTION_PRODUCT,
  },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  subTotal: { type: Number, required: true },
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
  CONSTANT.COLLECTION_ORDER_ITEM,
  orderItemSchema,
  CONSTANT.COLLECTION_ORDER_ITEM,
);
