import mongoose from "mongoose";

const { ObjectId } = mongoose.Types;
const AUTH_FAILED = "Authentication failed";
const ITEM_NOT_FOUND = "Item not found";
const RECORD_NOT_FOUND = `Record not found`;
const SOMETHING_WENT_WRONG = "Something went wrong try again later";
const PASSWORD_CHANGED_SUCCESS = "Password changed successfully";
const LOGIN_SUCCESS = "Login successful";
const WE_CANNOT_FIND_YOUR_TENANT = `We cannot find your tenant`;
const SUCCESS = `| Success :`;
const MESSAGE = `| Message :`;
const USERID = `| UserId :`;
const VALIDATION_ERROR = `ValidationError`;
const CAST_ERROR = `CastError`;
const ERR_ASSERTION = `ERR_ASSERTION`;
const JWT_ERROR = "JsonWebTokenError";
const PLEASE_PROVIDE_EMAIL = `Please provide email`;
const PLEASE_PROVIDE_VALID_EMAIL = `Please provide valid email`;
const PLEASE_PROVIDE_FIRST_NAME = `please provide first name`;
const PLEASE_PROVIDE_VALID_DOB_18='Date of birth should be greater than 18 years';
const PLEASE_PROVIDE_DESCRIPTION = `Please Provide Description`;
const MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS = `Membership payment status updated successfully`
const PLEASE_PROVIDE_PASSWORD = `please provide password`;
const PLEASE_PROVIDE_STRONG_PASSWORD = `The Password must contain at least 6 characters, including uppercase, lowercase, numbers and special characters`;
const PLEASE_PROVIDE_VALID_DATE = `Please Provide Valid Date`;
const PLEASE_PROVIDE_UPDATED_DATE = `Please Provide Updated Date`;
const PLEASE_PROVIDE_CREATED_DATE = `Please Provide Created Date`;
const IS_NOT_SUPPORTED = `is not supported`;
const HAS_VALID_INPUT = "has invalid input";
const ALREADY_EXISTS = "already exists";
const MALE = `Male`;
const FEMALE = `Female`;
const TRANSGENDER = `Transgender`;
const FORGOT_PASSWORD_HTML_TEMPLATE = `../utils/templates/forgot-password.html`;
const TEST = "test";
const LOCAL_DOMAIN = `http://localhost:3000`;
const PASSWORD_SETUP_ROUTE = `/admin/passwordSetup/?token=`;
const EMAIL_SEND = `Email sent successfully:`;
const PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY = `Webhook received`
const COLLECTION_USERS = `user`;
const COLLECTION_USER_ROLE = `userRole`;
const COLLECTION_ROLE = `role`;
const COLLECTION_TENANT = `tenant`;
const INVALID_PAYLOAD = `Invalid payload received`;
const USER_NOT_FOUND_OR_INVALID = `User not found or invalid user`;
const PASSWORD_RESET_LINK_INVALID = `Reset link is invalid or expired`;
const INVALID_CREDENTIAL = `Invalid Email or Password`;
const BLACKLISTED = `You are blacklisted, Try again after one minute.`;
const NOT_AUTHORIZE = `Not authorize to access this route`;
const FORGOT_PASSWORD_RESPONSE = `Forgot password mail sent successfully, please check the email`;
const PASSWORD_ALREADY_UPDATED = `Password already updated`;
const TOKEN_VERIFICATION_MESSAGE = `Token verified successfully`;
const FORGOT_PASSWORD_SUBJECT = `Forgot Your Password? Let's Get You a New One`;

//fields
const SUPER_ADMIN_ROLE = `SUPER_ADMIN`;
const SUPER_ADMIN_ROLE_NAME = `SUPER ADMIN`;
// The old portal's staff roles below the super admin (state staff, district staff) and its members.
const STATE_ADMIN_ROLE = `STATE_ADMIN`;
const STATE_MEMBER_ROLE = `STATE_MEMBER`;
const DISTRICT_ADMIN_ROLE = `DISTRICT_ADMIN`;
const DISTRICT_MEMBER_ROLE = `DISTRICT_MEMBER`;
// Website customers: a role with no access rights (see models/User.ts).
const CUSTOMER_ROLE = `CUSTOMER`;
const CREATE_ACCESS = "create";
const EDIT_ACCESS = "edit";
const VIEW_ACCESS = "view";
const DELETE_ACCESS = "delete";
const COMMON_ACCESS = "common_access";
const APPROVE_ACCESS = "approve";

const TENANT_DATA = {
  tenantId: "T001",
  email: "tnsftest@gmail.com",
  streetAddress: "No:45 , Gowrivakkam",
  country: "India",
  city: "Chennai",
  state: "Tamil Nadu",
  postalCode: 600125,
  description: "TNSF Tenant",
};

const SUPER_ADMIN_ROLE_ID = new ObjectId();
const SUPER_ADMIN_ROLE_DATA = {
  _id: SUPER_ADMIN_ROLE_ID,
  role: SUPER_ADMIN_ROLE,
  roleName: SUPER_ADMIN_ROLE_NAME,
  tenantId: TENANT_DATA.tenantId,
};

const SUPER_ADMIN_USER_ID = new ObjectId();
const SUPER_ADMIN_USER_ROLE_ID = new ObjectId();
const SUPER_ADMIN_USER_DATA = {
  _id: SUPER_ADMIN_USER_ID,
  email: "superadmin@gmail.com",
  firstName: "super",
  lastName: "admin",
  gender: "Male",
  phoneNumber: "7890527891",
  contactNumber: "7890527891",
  dateOfBirth: "2003-02-28",
  password: "Apsi@123",
  userRoleId: SUPER_ADMIN_USER_ROLE_ID,
  tenantId: TENANT_DATA.tenantId,
};

const SUPER_ADMIN_USER_ROLE_DATA = {
  _id: SUPER_ADMIN_USER_ROLE_ID,
  userId: SUPER_ADMIN_USER_ID,
  roleId: SUPER_ADMIN_ROLE_ID,
  access: [CREATE_ACCESS, VIEW_ACCESS, EDIT_ACCESS, DELETE_ACCESS, COMMON_ACCESS, APPROVE_ACCESS],
};

const CONSTANT = {
  AUTH_FAILED,
  SOMETHING_WENT_WRONG,
  ITEM_NOT_FOUND,
  PASSWORD_CHANGED_SUCCESS,
  BLACKLISTED,
  INVALID_CREDENTIAL,
  LOGIN_SUCCESS,
  SUCCESS,
  NOT_AUTHORIZE,
  MESSAGE,
  USERID,
  VALIDATION_ERROR,
  JWT_ERROR,
  CAST_ERROR,
  ERR_ASSERTION,
  PLEASE_PROVIDE_EMAIL,
  PLEASE_PROVIDE_FIRST_NAME,
  PLEASE_PROVIDE_STRONG_PASSWORD,
  PLEASE_PROVIDE_PASSWORD,
  PLEASE_PROVIDE_UPDATED_DATE,
  PLEASE_PROVIDE_CREATED_DATE,
  PLEASE_PROVIDE_VALID_DATE,
  PLEASE_PROVIDE_VALID_DOB_18,
  PLEASE_PROVIDE_DESCRIPTION,

  IS_NOT_SUPPORTED,
  TRANSGENDER,
  FEMALE,
  MALE,
  TEST,
  LOCAL_DOMAIN,
  PASSWORD_SETUP_ROUTE,
  EMAIL_SEND,
  PLEASE_PROVIDE_VALID_EMAIL,
  COLLECTION_USERS,
  PASSWORD_ALREADY_UPDATED,
  FORGOT_PASSWORD_RESPONSE,
  INVALID_PAYLOAD,
  USER_NOT_FOUND_OR_INVALID,
  FORGOT_PASSWORD_HTML_TEMPLATE,
  FORGOT_PASSWORD_SUBJECT,
  TOKEN_VERIFICATION_MESSAGE,
  HAS_VALID_INPUT,
  ALREADY_EXISTS,
  RECORD_NOT_FOUND,
  WE_CANNOT_FIND_YOUR_TENANT,
  PASSWORD_RESET_LINK_INVALID,
  COLLECTION_USER_ROLE,
  COLLECTION_ROLE,
  COLLECTION_TENANT,
  SUPER_ADMIN_USER_ROLE_DATA,
  SUPER_ADMIN_USER_DATA,
  TENANT_DATA,
  SUPER_ADMIN_ROLE_DATA,
  SUPER_ADMIN_ROLE,
  SUPER_ADMIN_ROLE_NAME,
  CUSTOMER_ROLE,
  STATE_ADMIN_ROLE,
  STATE_MEMBER_ROLE,
  DISTRICT_ADMIN_ROLE,
  DISTRICT_MEMBER_ROLE,
  CREATE_ACCESS,
  EDIT_ACCESS,
  DELETE_ACCESS,
  VIEW_ACCESS,
  MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS,
  PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY,
  COMMON_ACCESS,
  APPROVE_ACCESS,
};

export default CONSTANT;
