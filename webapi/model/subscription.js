const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const testTypeSchema = new mongoose.Schema(
  {
    online: {
      type: Boolean,
      default: false,
    },
    offline: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const SubscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  productId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_MAGAZINE,
  },
  categoryId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_CATEGORY,
  },
  testType: {
    type: testTypeSchema,
  },
  subscriptionType: {
    type: String,
    trim: true,
    enum: {
      values: [
        CONSTANT.SUBSCRIPTION_TYPE_LIFE,
        CONSTANT.SUBSCRIPTION_TYPE_YEARLY,
      ],
    },
  },
  startDate: {
    type: Date,
    required: [true, CONSTANT.PLEASE_PROVIDE_START_DATE],
    validate: {
      validator: validator.isDate,
      message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
    },
    default: Date.now(),
  },
  endDate: {
    type: Date,
    required: [true, CONSTANT.PLEASE_PROVIDE_END_DATE],
    validate: {
      validator: validator.isDate,
      message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
    },
    default: Date.now(),
  },
  price: {
    type: String,
  },
  discountPercentage: {
    type: Number,
    default: 0,
    required: [true, CONSTANT.PLEASE_PROVIDE_DISCOUNT_PERCENTAGE],
  },
  totalPrice: {
    type: Number || String,
    default: 0,
    required: [true, CONSTANT.PLEASE_PROVIDE_TOTAL_AMOUNT],
  },
  autoRenewal: {
    type: Boolean,
    default: true,
  },
  subscriptionStatus: {
    type: String,
    trim: true,
    enum: {
      values: [CONSTANT.ON_HOLD, CONSTANT.APPROVED, CONSTANT.NEW],
      message: `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    },
    default: CONSTANT.NEW,
  },
  remarks: {
    type: String,
  },
  status: {
    type: String,
    trim: true,
    enum: {
      values: [CONSTANT.EXPIRED, CONSTANT.ACTIVE, CONSTANT.IN_ACTIVE],
      message: `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    },
    default: CONSTANT.ACTIVE,
  },
  numberOfSubscription: {
    type: Number,
  },
  nameOfInstitution: {
    type: String,
  },
  headOfInstitution: {
    type: String,
  },
  stateId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_STATE,
  },
  districtId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_DISTRICT,
  },
  tenantId: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  subUniqueId: {
    type: String,
  },
  extendedDate: {
    type: Date,
    default: null,
  },
  complaint: {
    type: String,
    default: null,
  },
  complaintStatus: {
    type: String,
    trim: true,
    enum: {
      values: [CONSTANT.RESOLVED, CONSTANT.RAISED],
    },
  },
  adminRemarks: {
    type: String,
    default: null,
  },
  from:{
    type: String,
    default: "",
    enum:{
      values:[CONSTANT.WEBSITE,CONSTANT.PORTAL,""]
    }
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

module.exports = mongoose.model(
  CONSTANT.COLLECTION_SUBSCRIPTION,
  SubscriptionSchema,
  CONSTANT.COLLECTION_SUBSCRIPTION
);
