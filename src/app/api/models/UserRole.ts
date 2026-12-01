import mongoose from "mongoose";
import validator from "validator";
import CONSTANT from "../utils/const";



const UserRoleSchema = new mongoose.Schema<any>({
  userId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_USERS,
  },
  roleId: {
    type: mongoose.Types.ObjectId,
    ref: CONSTANT.COLLECTION_ROLE,
  },
  access: {
    type: [String],
    enum: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS ,CONSTANT.APPROVE_ACCESS],
    default: [CONSTANT.VIEW_ACCESS, CONSTANT.COMMON_ACCESS]
  },
  isActive: {
    type: Boolean,
    default: true,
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

const UserRole = (mongoose.models[CONSTANT.COLLECTION_USER_ROLE] as mongoose.Model<any>) ?? mongoose.model(CONSTANT.COLLECTION_USER_ROLE,
  UserRoleSchema,
  CONSTANT.COLLECTION_USER_ROLE,
);

export default UserRole;
