import mongoose, { type Document, type Model, type Types } from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";
import CONSTANT from "../utils/const";

export interface IAddress {
  firstName?: string;
  lastName?: string;
  company?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  phone?: string;
  email?: string;
}

export interface ICartLine {
  slug: string;
  variationId?: number;
  qty: number;
}

/**
 * A website customer: a user with `isCustomer` set and the CUSTOMER role (a user-role with no access rights, so a
 * customer never passes a staff permission check). Customers sign in through the shop, never the staff sign-in, and keep
 * their password in `passwordHash` (staff use `password`). `legacyPassword` keeps an old WordPress hash so a person can
 * sign in once with their existing password, after which it is replaced by a modern hash (and removed).
 */
export interface ICustomer extends Document {
  _id: Types.ObjectId;
  isCustomer: boolean;
  isActive: boolean;
  wpId: number;
  email: string;
  login: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  /** Product slugs saved with the heart button, oldest first (shared by the website and the app). */
  wishlist?: string[];
  /** Cart lines (prices are looked up when shown or paid for; shared by the website and the app). */
  cart?: ICartLine[];
  /** The billing address (one per customer). Shipping addresses are saved in userAddress (several per customer). */
  billing?: IAddress;
  legacyPassword?: { algo: "phpass" | "wp-bcrypt" | "unknown"; hash: string };
  passwordHash?: string;
  passwordChangedAt?: Date;
  /** SHA-256 of the single-use "Lost your password?" key that was e-mailed; the key itself is never stored. */
  resetKeyHash?: string;
  resetKeyExpires?: Date;
  registeredAt?: Date;
  userRoleId?: Types.ObjectId;
}

const AddressSchema = new mongoose.Schema<IAddress>(
  { firstName: String, lastName: String, company: String, address1: String, address2: String, city: String, state: String, postcode: String, country: String, phone: String, email: String },
  { _id: false }
);
const CartLineSchema = new mongoose.Schema<ICartLine>({ slug: { type: String, required: true }, variationId: Number, qty: { type: Number, required: true } }, { _id: false });

// Staff rules that do not apply to customers (imported WordPress customers often have no first name, and a customer may
// change the e-mail they sign in with).
function isStaff(this: { isCustomer?: boolean }) {
  return !this.isCustomer;
}

const UserSchema = new mongoose.Schema<any>({
  email: {
    type: String,
    unique: true,
    required: [true, CONSTANT.PLEASE_PROVIDE_EMAIL],
    validate: {
      validator: validator.isEmail,
      message: CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    },
    immutable: isStaff,
    trim: true,
  },
  firstName: {
    type: String,
    required: [isStaff, CONSTANT.PLEASE_PROVIDE_FIRST_NAME],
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
      validator: function (value: any) {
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
    required: [isStaff, CONSTANT.PLEASE_PROVIDE_PASSWORD],
    match: [
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}\[\]:";'<>?,.\/]).{6,}$/,
      CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD,
    ],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  // Sessions issued before this moment are no longer accepted (see middleware/auth.ts).
  passwordChangedAt: {
    type: Date,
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

  // ---- website customers (see ICustomer) ----
  isCustomer: { type: Boolean, default: false, index: true },
  /** WordPress user id, or 10,000,001+ for accounts made on this site; reviews and orders of the old site refer to it. */
  wpId: Number,
  login: { type: String, trim: true },
  displayName: String,
  wishlist: { type: [String], default: undefined },
  cart: { type: [CartLineSchema], default: undefined },
  billing: AddressSchema,
  legacyPassword: { type: new mongoose.Schema({ algo: String, hash: String }, { _id: false }), select: false },
  passwordHash: { type: String, select: false },
  resetKeyHash: { type: String, select: false },
  resetKeyExpires: Date,
  registeredAt: Date,
});
UserSchema.index({ wpId: 1 }, { unique: true, partialFilterExpression: { wpId: { $type: "number" } } });

UserSchema.pre("save", async function (this: any) {
  if (this.isModified("email")) {
    this.email = this.email.toLowerCase().trim();
  }
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});
UserSchema.methods.comparePassword = async function (candidatePassword: any) {
  // Customers have no staff password.
  if (!this.password || typeof candidatePassword !== "string") return false;
  const isMatch = await bcrypt.compare(candidatePassword, this.password);
  return isMatch;
};

const User = (mongoose.models[CONSTANT.COLLECTION_USERS] as mongoose.Model<any>) ?? mongoose.model(CONSTANT.COLLECTION_USERS,
  UserSchema,
  CONSTANT.COLLECTION_USERS,
);

/** The users collection seen as customers. Always query it with `isCustomer: true`. */
export const Customer = User as unknown as Model<ICustomer>;

export default User;
