const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data = require("../data");

let superAdminToken;
let stateAdminToken;
let districtAdminToken;
// eslint-disable-next-line no-unused-vars
let stateId;

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});

afterAll(async () => {
  await testSetup.teardown();
});

beforeAll(async () => {
  const superAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "superAdmin@gmail.com",
      password: "Apsi@123",
    });
  superAdminToken = superAdminLogin.body.resultObject.token;
  const stateAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
  stateAdminToken = stateAdminLogin.body.resultObject.token;
  const districtAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
    districtAdminToken = districtAdminLogin.body.resultObject.token;
});

describe("Create State", () => {
  it("Super admin create state successfully", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Kerala",
        stateCode: "KL",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
      });
    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE} ${CONSTANT.CREATED_SUCCESSFULLY}`
    );
    stateId = response.body.resultObject._id;
  });

  it("State admin create state error", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "Andra",
        stateCode: "AP",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe("State Code already exists");
  });

  it("Super admin create state with empty stateName", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "",
        stateCode: "TN",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE);
  });

  it("Super admin create state with empty stateCode", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_CODE);
  });

  it("Super admin create state with empty countryId", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "",
        tenantId: "T001",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_COUNTRY_ID);
  });

  it("Super admin create state with invalid string on countryID", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "asa",
        tenantId: "T001",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_COUNTRY_ID);
  });

  it("Super admin create state with invalid countryId", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super admin create state with invalid tenant", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_TENANT_ID);
  });

  it("Super admin create state with empty tenant", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T012",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.TENANT_NOT_RELATED)
  });

  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.STATE_CREATE_API);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("View State", () => {
  it("Super admin view state with valid state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("Super admin view state with not existing state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super admin view state with invalid state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/670519c3b0d71c6063301bb1`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("State admin view state with valid state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("State admin view state with not existing state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("State admin view state with invalid state id", async () => {
    const response = await request
      .get(`${CONSTANT_API.STATE_VIEW_API}/670519c3b0d71c6063301bb3`)
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  });

  it("If access this route without token", async () => {
    const response = await request.get(
      `${CONSTANT_API.STATE_VIEW_API}/${data.STATE_DATA.stateTwo._id}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("Edit State", () => {
  it("Super admin edit state with valid state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
        isActive:true
      });
    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE} ${CONSTANT.UPDATE_SUCCESS}`
    );
  });

  it("Super admin edit state with not existing state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super admin edit state with invalid state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  });

  it("State admin edit state with valid state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE} ${CONSTANT.UPDATE_SUCCESS}`
    );
  });

  it("State admin edit state with not existing state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("State admin edit state with invalid state id", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "TN",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  });

  it("Super admin create state with empty stateName", async () => {
    const response = await request
      .post(CONSTANT_API.STATE_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "",
        stateCode: "TN",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE);
  });

  it("Super admin update state with empty stateCode", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_CODE);
  });

  it("State admin create state with empty stateName", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "",
        stateCode: "TN",
        countryId: data.COUNTRY_DATA.dataOne._id,
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE);
  });

  it("State admin update state with empty stateCode", async () => {
    const response = await request
      .put(`${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateName: "Tamil Nadu",
        stateCode: "",
        countryId: "670519c3b0d71c6063301bb2",
        tenantId: "T001",
        isActive:true
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_CODE);
  });

  it("If access this route without token", async () => {
    const response = await request.put(
      `${CONSTANT_API.STATE_EDIT_API}/${data.STATE_DATA.dataOne._id}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("delete State", () => {
  it("State admin delete state failed", async () => {
    const response = await request
      .delete(
        `${CONSTANT_API.STATE_DELETE_API}/${data.STATE_DATA.stateFive._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`);
  });

  it("Super admin delete state failed, associated with subscription", async () => {
    const response = await request
      .delete(
        `${CONSTANT_API.STATE_DELETE_API}/${data.STATE_DATA.stateThree._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `${CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_SUBSCRIPTION}`
    );
  });

  it("Super admin delete state failed, associated with districts", async () => {
    const response = await request
      .delete(
        `${CONSTANT_API.STATE_DELETE_API}/${data.STATE_DATA.stateFour._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `${CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_DISTRICTS}`
    );
  });

  it("Super admin delete state failed, associated with users", async () => {
    const response = await request
      .delete(`${CONSTANT_API.STATE_DELETE_API}/${data.STATE_DATA.stateTwo._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `${CONSTANT.COULD_NOT_DELETE_STATES_BECAUSE_OF_USERS}`
    );
  });

  it("Super admin delete state with not existing state id", async () => {
    const response = await request
      .delete(`${CONSTANT_API.STATE_DELETE_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super admin delete state with invalid state id", async () => {
    const response = await request
      .delete(`${CONSTANT_API.STATE_DELETE_API}/670519c3b0d71c6063301bb2`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  });

  it("If access this route without token", async () => {
    const response = await request.delete(`${CONSTANT_API.STATE_DELETE_API}/12`);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("List States", () => {
  it("Super Admin access with correct query params", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=${data.COUNTRY_DATA.dataOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE}s ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("Super Admin access with invalid tenantId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=T01&countryId=${data.COUNTRY_DATA.dataOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
    );
  });

  it("Super Admin access with invalid countryId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=6703a6edd17947ed0d56b417`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super Admin access with other tenant's countryId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=${data.COUNTRY_DATA.secondTenantCountryOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_BELONGS} the ${CONSTANT.TENANT}`
    );
  });

  it("State Admin access this route", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=${data.COUNTRY_DATA.dataOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE}s ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("State Admin access with other tenantId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.tenantTwo.tenantId}&countryId=${data.COUNTRY_DATA.secondTenantCountryOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
    );
  });

  it("State Admin access with other tenant's countryId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=${data.COUNTRY_DATA.secondTenantCountryOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_BELONGS} the ${CONSTANT.TENANT}`
    );
  });

  it("state Admin access with invalid countryId", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=6703a6edd17947ed0d56b417`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.COUNTRY} ${CONSTANT.RECORD_DOES_NOT_BELONGS} the ${CONSTANT.TENANT}`
    );
  });
  
  it("District admin access failed", async () => {
      const response = await request.get(`${CONSTANT_API.STATE_LIST_STATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&countryId=${data.COUNTRY_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${districtAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.STATE}s ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });

  it("If access this route without token", async () => {
    const response = await request.get(`${CONSTANT_API.STATE_LIST_STATE_API}`);
    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});
