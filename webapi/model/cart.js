const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CONSTANT = require("../utils/const");
// This is the dummy schema for cart collection, this is used for the purpose of product deletion.

const cartSchema = new Schema(
  {
    _id: {
      type: Schema.Types.ObjectId, 
      required: true 
    },
    userId: { 
      type: Schema.Types.ObjectId, required: true, 
      ref: CONSTANT.COLLECTION_USERS 
    },
    productId: { 
      type: Schema.Types.ObjectId,
       required: true, 
       ref: CONSTANT.COLLECTION_PRODUCT 
    },
    quantity: { 
      type: Number, 
      required: true 
    },
    price: { 
      type: Number, 
      required: true
    },
    stateId: { 
      type: Schema.Types.ObjectId, 
      required: true, ref: CONSTANT.COLLECTION_STATE 
  },
    tenantId: {
      type: String, 
      required: true 
    },
    isActive:{
        type:Boolean
    }
  }
);

module.exports = mongoose.model(CONSTANT.COLLECTION_CART, cartSchema, CONSTANT.COLLECTION_CART);
