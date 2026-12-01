const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data  = require("../data");


let superAdminToken
let stateAdminToken
let countryId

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
});

describe("Create Country", () => {
  it("Super admin create country successfully", async () => {
    const response = await request.post(CONSTANT_API.COUNTRY_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      countryName: "Australia",
      countryCode: "AU",
      tenantId:"T001",
    });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.COUNTRY_CREATED);
    countryId=response.body.resultObject.id
  });
  
  it("Super admin create country with empty countryName", async () => {
    const response = await request.post(CONSTANT_API.COUNTRY_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      countryName: "",
      countryCode: "AU",
      tenantId:"T001",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_COUNTRY_NAME);
  });
  
  it("Super admin create country with existing countryName", async () => {
    const response = await request.post(CONSTANT_API.COUNTRY_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      countryName: "Australia",
      countryCode: "AU",
      tenantId:"T001",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`Country Name ${CONSTANT.ALREADY_EXISTS}`);
  });
  
  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.COUNTRY_CREATE_API)
    .send({
      countryName: "Australia",
      countryCode: "AU",
      tenantId:"T001",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});
  
describe("List Country", () => {  
    it("Super admin list country successfully with tenantId", async () => {
      const response = await request.get(`${CONSTANT_API.COUNTRY_LIST_API}?tenantId=T001`)
      .set("Authorization", `Bearer ${superAdminToken}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.COUNTRY_LISTED);
    });
    
    it("state admin list country successfully", async () => {
      const response = await request.get(`${CONSTANT_API.COUNTRY_LIST_API}?tenantId=T001`)
      .set("Authorization", `Bearer ${stateAdminToken}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.COUNTRY_LISTED);
    });
   
    it("If access route with out token", async () => {
      const response = await request.get(`${CONSTANT_API.COUNTRY_LIST_API}?tenantId=`)
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("Update Country", () => {
    it("Super admin update country successfully", async () => {
      const response = await request.put(`${CONSTANT_API.COUNTRY_UPDATE_API}${countryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        countryName: "Australia",
        countryCode: "AU",
      });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.COUNTRY_UPDATED);
    });
   
    it("Super admin update country with invalidId", async () => {
      const response = await request.put(`${CONSTANT_API.COUNTRY_UPDATE_API}${"InvalidId"}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        countryName: "Australia",
        countryCode: "AU",
      });
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.RECORD_NOT_FOUND);
    });
    
    it("Super admin update country with empty countryName", async () => {
        const response = await request.put(`${CONSTANT_API.COUNTRY_UPDATE_API}${countryId}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        countryName: "",
        countryCode: "AU",
        tenantId:"T001",
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_COUNTRY_NAME);
    });
    
    it("Super admin update country with existing countryName", async () => {
        const response = await request.put(`${CONSTANT_API.COUNTRY_UPDATE_API}${countryId}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        countryName: "India",
        countryCode: "AU"
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(`Country Name ${CONSTANT.ALREADY_EXISTS}`);
    });
    
    it("If access this route without token", async () => {
        const response = await request.put(`${CONSTANT_API.COUNTRY_UPDATE_API}${countryId}`)
      .send({
        countryName: "Australia",
        countryCode: "AU",
      });
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("Delete Country", () => {
    it("Super admin delete country successfully", async () => {
      const response = await request.delete(`${CONSTANT_API.COUNTRY_DELETE_API}${countryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.COUNTRY_DELETED);
    });
   
    it("Super admin delete country with invalidId", async () => {
        const response = await request.delete(`${CONSTANT_API.COUNTRY_DELETE_API}${"670630dbfb6dd8aa5a2a65d2"}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.ITEM_NOT_FOUND);
    });
    
    
    it("Super admin delete country which have states", async () => {
        const response = await request.delete(`${CONSTANT_API.COUNTRY_DELETE_API}${data.COUNTRY_DATA.dataOne._id}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.COUNTRY_DELETION_FAILED);
    });
    
    it("If access this route without token", async () => {
        const response = await request.delete(`${CONSTANT_API.COUNTRY_DELETE_API}${data.COUNTRY_DATA.dataOne._id}`)
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});