const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");

let superAdminToken
let stateAdminToken
let districtAdminToken

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});


afterAll(async () => {
    await testSetup.teardown();
});

beforeAll(async () => {
    const superAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "superAdmin@gmail.com",
      password: "Apsi@123",
    });
    superAdminToken=superAdminLogin.body.resultObject.token
    const stateAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
    stateAdminToken=stateAdminLogin.body.resultObject.token
    const districtAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
    districtAdminToken=districtAdminLogin.body.resultObject.token
});

describe("Role list", () => {
  it("Super admin list role user successfully", async () => {
    const response = await request.get(CONSTANT_API.GET_ROLE_API)
    .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.ROLE_LISTED)
  });

  it("State admin list role user successfully", async () => {
    const response = await request.get(CONSTANT_API.GET_ROLE_API)
    .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.ROLE_LISTED)
  });

  it("District admin list role user successfully", async () => {
    const response = await request.get(CONSTANT_API.GET_ROLE_API)
    .set("Authorization", `Bearer ${districtAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.ROLE_LISTED);
  });

  it("user access the route with out token", async () => {
    const response = await request.get(CONSTANT_API.GET_ROLE_API);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);  
  });
});