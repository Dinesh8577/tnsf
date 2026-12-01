const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const data = require("./data");
const tenant = require("../../src/app/api/models/Tenant").default;
const role = require("../../src/app/api/models/Role").default;
const user = require("../../src/app/api/models/User").default;
const userRole = require("../../src/app/api/models/UserRole").default;
let mongoServer;

async function setup() {
  await mongoose.disconnect();
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  await mongoose.connect(process.env.MONGODB_URI);
}

async function teardown() {
  await mongoose.disconnect();
  await mongoServer.stop();
}

const seedDatabase = async () => {
  await tenant.create(data.TENANT_DATA);
  await role.insertMany(data.ROLE_DATA);
  await user.insertMany(Object.values(data.USER_DATA));
  await userRole.insertMany(data.USER_ROLE_DATA);
};

module.exports = { seedDatabase, setup, teardown };
