const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data  = require("../data");


let superAdminToken
let stateAdminToken
let districtId
let districtIdTwo
// eslint-disable-next-line no-unused-vars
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
    const districtAdminLogin = await request
        .post(CONSTANT_API.ACCOUNT_LOGIN_API)
        .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
        .send({
          email: "districtAdminOne@gmail.com",
          password: "Apsi@123",
        });
      districtAdminToken = districtAdminLogin.body.resultObject.token;
    
});

describe("Create District", () => {
  it("Super admin create district successfully", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      districtName: "Chennai",
      districtCode: "CHN",
      tenantId:"T001",
      stateId:data.STATE_DATA.stateThree._id,
    });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.DISTRICT_CREATED);
    districtId=response.body.resultObject.id
  });
  
  it("Super admin create district with empty districtName", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      districtName: "",
      districtCode: "CHN",
      tenantId:"T001",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME);
  });
  
  it("Super admin create district with empty districtCode", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      districtName: "",
      districtCode: "CHN",
      tenantId:"T001",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME);
  });
  
  it("Super admin create district with existing districtName", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${superAdminToken}`)
    .send({
      districtName: "Chennai",
      districtCode: "CHEN",
      tenantId:"T001",
      stateId:data.STATE_DATA.stateThree._id,
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`District Name ${CONSTANT.ALREADY_EXISTS}`);
  });
  
  it("State admin create district successfully", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      districtName: "coimbature",
      districtCode: "CBM",
      tenantId:"T001",
      stateId:data.STATE_DATA.dataOne._id,
    });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.DISTRICT_CREATED);
    districtIdTwo=response.body.resultObject.id
  });
  
  it("State admin create district for other state", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      districtName: "coimbature",
      districtCode: "COMB",
      tenantId:"T001",
      stateId:data.STATE_DATA.stateFive._id,
    });
    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.CANT_CREATE_DISTRICT);
  });
  
  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.DISTRICT_CREATE_API)
    .send({
      districtName: "Australia",
      districtCode: "AU",
      tenantId:"T001",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});
  
describe("List District", () => {
    it("Super admin list district successfully", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_LIST_API}?tenantId=T001&&stateId=${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
    });
  
    it("Super admin list district with invalid tenantId", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_LIST_API}?tenantId=invalid&&stateId=${data.STATE_DATA.stateThree._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.TENANT_NOT_RELATED);
    });
    
    it("state admin list district successfully", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_LIST_API}?tenantId=T001&&stateId=${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
    });

    it("List districts based on tenant ID using the default token successfully", async () => {
      const response = await request.get(`${CONSTANT_API.PUBLIC_DISTRICT_LIST_API}?tenantId=T001`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
    });
   
    it("If access route with out token", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_LIST_API}?stateId=`)
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("Update District", () => {
    it("Super admin update district successfully", async () => {
      const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${districtId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtName: "Chennai east",
        districtCode: "CHH",
      });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_UPDATED);
    });
   
    it("Super admin update district with invalidId", async () => {
      const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${"InvalidId"}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtName: "Chennai",
        districtCode: "CHH",
      });
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.RECORD_NOT_FOUND);
    });
    
    it("Super admin update district with empty districtName", async () => {
        const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${districtId}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtName: "",
        districtCode: "CHN",
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME);
    });
    
    it("If state admin update district successfully", async () => {
        const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${districtIdTwo}`)
        .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtName: "coimbature",
      });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_UPDATED);
    });
    
    it("If state admin update other state district", async () => {
        const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${districtId}`)
        .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtName: "chennai",
      });
      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.DISTRICT_NOT_RELATED);
    });
    
    it("If access this route without token", async () => {
        const response = await request.put(`${CONSTANT_API.DISTRICT_UPDATE_API}${districtId}`)
      .send({
        districtName: "Australia",
        districtCode: "AU",
      });
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("Delete District", () => {
    it("Super admin delete district successfully", async () => {
      const response = await request.delete(`${CONSTANT_API.DISTRICT_DELETE_API}${districtId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.DISTRICT_DELETED);
    });
   
    it("Super admin delete district with invalidId", async () => {
        const response = await request.delete(`${CONSTANT_API.DISTRICT_DELETE_API}${"670630dbfb6dd8aa5a2a65d2"}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.ITEM_NOT_FOUND);
    });

    it("If access this route without token", async () => {
        const response = await request.delete(`${CONSTANT_API.DISTRICT_DELETE_API}${districtIdTwo}`)
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("View District", () => {
  it("Super admin View district successfully", async () => {
    const response = await request.get(`${CONSTANT_API.DISTRICT_VIEW_API}${districtId}`)
    .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
  });
 
  it("Super admin delete district with invalidId", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_VIEW_API}${"670630dbfb6dd8aa5a2a65d2"}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.ITEM_NOT_FOUND);
  });
  
  
  it("state admin view district successfully", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_VIEW_API}${data.DISTRICT_DATA.districtOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
  });
 
  it("state admin view other state district district", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_VIEW_API}${data.DISTRICT_DATA.districtTwo._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.DISTRICT_LISTED);
  });

  it("If access this route without token", async () => {
      const response = await request.get(`${CONSTANT_API.DISTRICT_VIEW_API}${districtIdTwo}`)
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});