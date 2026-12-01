const mongoose = require('mongoose');
const CONSTANT = require('../utils/const');                                      

const dateObjectSchema = new mongoose.Schema({
  date: String,
  timezone_type: Number,
  timezone: String
}, { _id: false });

const billingSchema = new mongoose.Schema({
  first_name: String,
  last_name: String,
  company: String,
  address_1: String,
  address_2: String,
  city: String,
  state: String,
  postcode: String,
  country: String,
  email: String,
  phone: String
}, { _id: false });

const lineItemSchema = new mongoose.Schema({
  productId: Number,
  name: String,
  quantity: Number,
  price: Number,
  total: Number,
}, { _id: false });

const thulirTalentTestSchema = new mongoose.Schema(
  {
    order_id: { type: Number, required: true },
    status: String,
    total: String, // Keep as string to match WooCommerce format
    payment_method: String,
    transaction_id: String,
    customer_id: Number,
    date_created: dateObjectSchema,
    date_paid: dateObjectSchema,
    billing: billingSchema,
    line_items: [lineItemSchema],
  },
  { timestamps: true }
);

  module.exports = mongoose.model(
    CONSTANT.COLLECTION_THULIR_TALENT_TEST, 
    thulirTalentTestSchema, 
    CONSTANT.COLLECTION_THULIR_TALENT_TEST
);