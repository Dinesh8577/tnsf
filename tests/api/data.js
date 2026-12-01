// Seed data for the API tests: one tenant, the super-admin role and a plain staff role, and three staff accounts.
// superAdmin may edit the website; testuserone and stateAdminFour are staff without the super-admin role (used for 403s
// and the password flows). All addresses are fake.
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const bcrypt = require("bcryptjs");
const CONSTANT = require("../../src/app/api/utils/const").default;
const password = bcrypt.hashSync("Apsi@123", 10);

const TENANT_DATA = {
  tenantId: "T001",
  email: "testTenant1@gmail.com",
  streetAddress: "No:45 , Gowrivakkam",
  country: "India",
  city: "Chennai",
  state: "Tamil Nadu",
  postalCode: 600125,
  description: "Test Tenant",
};

const SUPER_ADMIN_ROLE_ID = new ObjectId();
const STAFF_ROLE_ID = new ObjectId();
const ROLE_DATA = [
  { _id: SUPER_ADMIN_ROLE_ID, role: CONSTANT.SUPER_ADMIN_ROLE, roleName: CONSTANT.SUPER_ADMIN_ROLE_NAME, tenantId: TENANT_DATA.tenantId, isActive: true },
  { _id: STAFF_ROLE_ID, role: "STAFF", roleName: "STAFF", tenantId: TENANT_DATA.tenantId, isActive: true },
];

const ALL_ACCESS = [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS, CONSTANT.COMMON_ACCESS, CONSTANT.APPROVE_ACCESS];

const staff = (email, userRoleId, extra = {}) => ({
  _id: new ObjectId(),
  email,
  firstName: "user",
  lastName: "one",
  gender: "Male",
  phoneNumber: "7890527891",
  contactNumber: "7890527891",
  dateOfBirth: "2003-02-28",
  password,
  userRoleId,
  isActive: true,
  tenantId: TENANT_DATA.tenantId,
  ...extra,
});

const SUPER_ADMIN_USER_ROLE_ID = new ObjectId();
const USER_ONE_ROLE_ID = new ObjectId();
const STATE_FOUR_ROLE_ID = new ObjectId();
const USER_DATA = {
  superAdmin: staff("superAdmin@gmail.com", SUPER_ADMIN_USER_ROLE_ID),
  userOne: staff("testuserone@gmail.com", USER_ONE_ROLE_ID, { isPasswordUpdated: true }),
  stateFour: staff("stateAdminFour@gmail.com", STATE_FOUR_ROLE_ID, { isPasswordUpdated: true }),
};

const USER_ROLE_DATA = [
  { _id: SUPER_ADMIN_USER_ROLE_ID, userId: USER_DATA.superAdmin._id, roleId: SUPER_ADMIN_ROLE_ID, access: ALL_ACCESS, isActive: true },
  { _id: USER_ONE_ROLE_ID, userId: USER_DATA.userOne._id, roleId: STAFF_ROLE_ID, access: ALL_ACCESS, isActive: true },
  { _id: STATE_FOUR_ROLE_ID, userId: USER_DATA.stateFour._id, roleId: STAFF_ROLE_ID, access: ALL_ACCESS, isActive: true },
];

module.exports = { TENANT_DATA, ROLE_DATA, USER_DATA, USER_ROLE_DATA };
