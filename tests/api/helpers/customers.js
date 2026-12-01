// Website customers for tests: a user with isCustomer set and the CUSTOMER role, made the way registration makes them.
const User = require("../../../src/app/api/models/User").default;
const { CustomerService } = require("../../../src/app/api/services/customerService");

/** Creates one customer (fields as stored on the user, e.g. passwordHash, legacyPassword, wpId, login). */
async function createCustomer(fields) {
  const user = await User.create({ isCustomer: true, ...fields });
  await CustomerService.grantCustomerRole(user._id);
  return user;
}

module.exports = { createCustomer };
