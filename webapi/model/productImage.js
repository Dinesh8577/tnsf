const mongoose = require("mongoose");
const CONSTANT = require("../utils/const");

const productImageSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_PRODUCT,
    required: true,
  },
  fieldname: { type: String },
  originalname: { type: String },
  encoding: { type: String },
  mimetype: { type: String, required: true },
  buffer: { type: Buffer, required: true },
  size: { type: Number, required: true },
});

module.exports = mongoose.model(
  CONSTANT.COLLECTION_PRODUCT_IMAGE,
  productImageSchema,
  CONSTANT.COLLECTION_PRODUCT_IMAGE,
);
