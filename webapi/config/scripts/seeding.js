require("dotenv").config({ path: "../../.env" });
const tenant = require("../../model/tenant");
const country = require("../../model/country");
const state = require("../../model/state");
const role = require("../../model/role");
const user = require("../../model/user");
const userAddress = require("../../model/userAddress");
const userRole = require("../../model/userRole");
const CONSTANT = require("../../utils/const")

const seeding = async function () {
  if ((await tenant.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await tenant.create(CONSTANT.TENANT_DATA)
  }
  if ((await country.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await country.create(CONSTANT.COUNTRY_DATA)
  }
  if ((await state.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await state.create(CONSTANT.STATE_DATA)
  }
  if ((await role.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await role.insertMany(CONSTANT.ROLE_DATA)
  } 
  if ((await user.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await user.create(CONSTANT.STATE_ADMIN_USER_DATA)
    await user.create(CONSTANT.SUPER_ADMIN_USER_DATA)
  }
  if ((await userAddress.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await userAddress.create(CONSTANT.USER_ADDRESS_DATA)
  } 
  if ((await userRole.collection.countDocuments().then((data) => {
    return data;
  })) == 0) {
    await userRole.create(CONSTANT.USER_ROLE_DATA)
    await userRole.create(CONSTANT.USER_ROLE_DATA_TWO)
  }
}
module.exports = seeding