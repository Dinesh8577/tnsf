const mongoose = require("mongoose");
const CONSTANT = require("../utils/const");

const ThulirSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    unique: true,
    immutable: true,
    trim: true,
  },
  district: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
  },
  schoolName: {
    type: String,
  },
  schoolType: {
    type: String,
    enum: [
      CONSTANT.ARASUPALLI,
      CONSTANT.ARASUTHAVIPALLI,
      CONSTANT.THANIYARPALLI,
    ],
  },
  homeLocation: {
    type: String,
    enum: [CONSTANT.SCHOOL, CONSTANT.VILLAGE, CONSTANT.ORUNGINAIPALAR],
  },
  homeName: {
    type: String,
  },
  registrationNumber: {
    type: Number,
  },
  registrationDate: {
    type: Date,
  },
  address: {
    type: String,
  },
  guideTeacher: {
    type: String,
  },
  guideContact: {
    type: Number,
  },
  childCoordinatorName: {
    type: String,
  },
  districtCoordinatorName: {
    type: String,
  },
  uniqueId: {
    type: String
  },
  magazine: {
    type: String,
    enum: [CONSTANT.THULIR_MAGAZINE, CONSTANT.JANTAR_MANTAR_MAGAZINE, CONSTANT.BOTH ]
  },
  children: [
    { 
      name: { type: String, trim: true }, 
      role: { 
        type: String, 
        enum: [
          CONSTANT.THULIR_CHILDREN_ROLE1, // captain
          CONSTANT.THULIR_CHILDREN_ROLE2, // vice_captain
          CONSTANT.THULIR_CHILDREN_ROLE3, // member
        ]
      },
      village: { type: String, trim: true },
    }
  ],
  isActive: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    default: "New",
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
      validator: function (v) {
        return /^[a-zA-Z0-9_\-\/]{10,30}$/.test(v);
      },
      message: CONSTANT.INVALID_PAYMENT_REFERENCE_ID,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  createdBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  updatedBy: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
});

module.exports = mongoose.model(CONSTANT.COLLECTION_THULIR_FORM, ThulirSchema);
