const mongoose = require("mongoose");
const CONSTANT = require("../utils/const");

const MembershipSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    trim: true,
  },
  mobileNumber: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_MOBILE_NUMBER],
    trim: true,
    unique: [true, CONSTANT.MOBILE_NUMBER_ALREADY_REGISTERED],
  },
  name: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_NAME],
    trim: true,
    validate: {
      validator: function (value) {
        return /^[A-Za-z\s]+$/.test(value);
      },
      message: "Name must contain only letters and spaces",
    },
  },
  district: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME],
    trim: true,
  },
  city: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_CITY],
    trim: true,
    validate: {
      validator: function (value) {
        return /^[A-Za-z\s]+$/.test(value);
      },
      message: "City must contain only letters and spaces",
    },
  },
  age: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_AGE],
    trim: true,
    validate: {
      validator: function (value) {
        return /^\d+$/.test(value);
      },
      message: "Age must contain only numbers",
    },
  },
  occupation: {
    type: String,
    trim: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_OCCUPATION],
    enum: [
      CONSTANT.ARASUVELAI,
      CONSTANT.THANIYARPANI,
      CONSTANT.ARASUPALLI_AASIRIYAR,
      CONSTANT.THANIYARPALLI_AASIRIYAR,
      CONSTANT.ARASUKALOORI_AASIRIYAR,
      CONSTANT.THANIYARKALOORI_AASIRIYAR,
      CONSTANT.KALAI_ARIVIYAL_KALOORI_MAANAVAR,
      CONSTANT.PORIYIYAL_MAANAVAR,
      CONSTANT.AAIVU_MAANAVAR,
      CONSTANT.MARUTHUVA_MAANAVAR,
      CONSTANT.SATTA_KALOORI_MAANAVAR,
      CONSTANT.PALLI_MAANAVAR,
      CONSTANT.SUYATHOZHIL,
    ],
  },
  workLocation: {
    type: String,
    trim: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_WORK_LOCATION],
  },
  residentialAddress: {
    type: String,
    trim: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_ADDRESS],
  },
  state: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_STATE],
    trim: true,
    validate: {
      validator: function (value) {
        return /^[A-Za-z\s]+$/.test(value);
      },
      message: "State must contain only letters and spaces",
    },
  },
  pinCode: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_PIN_CODE],
    trim: true,
  },
  guardianName: {
    type: String,
    trim: true,
  },
  interestedArea: {
    type: String,
  },
  participation: {
    type: String,
    trim: true,
    enum: [
      CONSTANT.THULIR_VINADI_VINA,
      CONSTANT.DHESIYA_KULANTHAIGAL_ARIVIYAL_MAANADU,
      CONSTANT.THULIR_KULANDHAIGAL_ARIVIYAL_THIRUVIZHA,
      CONSTANT.THULIR_THIRANARIDHAL_THERVU,
      CONSTANT.KARUTHARANGUGAL_PAYIRCHIGAL_VAASIPU_MUGAAMGAL,
      CONSTANT.ITHUVARAI_NIGALVUGALIL_PANGERKAVILLAI,
    ],
  },
  willingToJoin: {
    type: String,
    required: [true, CONSTANT.PLEASE_SELECT_THE_OPTION],
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    default: "New",
  },
  uniqueId: {
    type: String
  },
  razorpayPaymentId: {
    type: String,
  },
  razorpayOrderId: {
    type: String,
  },
  razorpaySignature: {
    type: String,
  },
  paymentStatus: {
    type: String,
    enum: [CONSTANT.PENDING, CONSTANT.COMPLETED],
    required: true,
  },
  paymentReferenceId: {
    type: String,
    trim: true,
    validate: {
      validator: function (value) {
        return /^[a-zA-Z0-9_\-\/]{10,30}$/.test(value);
      },
      message: CONSTANT.INVALID_PAYMENT_REFERENCE_ID,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now(),
    immutable: true,
  },
  createdBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  updatedAt: {
    type: Date,
    default: Date.now(),
  },
  updatedBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
});

module.exports = mongoose.model(
  CONSTANT.COLLECTION_MEMBERSHIP,
  MembershipSchema,
  CONSTANT.COLLECTION_MEMBERSHIP,
);
