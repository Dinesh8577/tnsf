const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const CONSTANT = require("../utils/const");

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_EMAIL],
    validate: {
      validator: validator.isEmail,
      message: CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    },
    immutable: true,
    trim: true,
  },
  firstName: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_FIRST_NAME],
  },
  lastName: {
    type: String,
  },
  gender: {
    type: String,
    enum: {
      values: [CONSTANT.MALE, CONSTANT.FEMALE, CONSTANT.TRANSGENDER],
      message: `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    },
  },

  dateOfBirth: {
    type: Date,
    validate: {
      validator: function (value) {
        const today = new Date();
        const minDate = new Date(today.setFullYear(today.getFullYear() - 18));
        return value <= minDate;
      },
    },
    message: CONSTANT.PLEASE_PROVIDE_VALID_DOB_18,
  },
  phoneNumber: {
    type: String,
    trim: true,
  },
  contactNumber: {
    type: String,
    trim: true,
  },
  password: {
    type: String,
    required: [true, CONSTANT.PLEASE_PROVIDE_PASSWORD],
    match: [
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}\[\]:";'<>?,.\/]).{6,}$/,
      CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD,
    ],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isPasswordUpdated: {
    type: Boolean,
    default: true,
  },
  passwordToken: {
    type: String,
  },
  isBlackList: {
    type: Boolean,
    default: false,
  },
  loginFailedCount: {
    type: Number,
    default: 0,
  },
  blackListExpiry: {
    type: Number,
    default: Date.now(),
  },
  userAddressId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USER_ADDRESS,
  },
  userRoleId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USER_ROLE,
  },
  tenantId: {
    type: String,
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

UserSchema.pre("save", async function () {
  if (this.isModified("email")) {
    this.email = this.email.toLowerCase().trim();
  }
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});
UserSchema.methods.comparePassword = async function (candidatePassword) {
  const isMatch = await bcrypt.compare(candidatePassword, this.password);
  return isMatch;
};

module.exports = mongoose.model(
  CONSTANT.COLLECTION_USERS,
  UserSchema,
  CONSTANT.COLLECTION_USERS,
);
