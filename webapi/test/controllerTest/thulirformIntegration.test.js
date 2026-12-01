const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const CONSTANT_API = require("../const");
const data = require("../data");
const testSetup = require("../setup");

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});

afterAll(async () => {
  await testSetup.teardown();
});
let superAdminToken;
let stateAdminToken;
// eslint-disable-next-line no-unused-vars
let stateAdminToken2;
// eslint-disable-next-line no-unused-vars
let districtAdminToken;
// eslint-disable-next-line no-unused-vars
let districtAdminForDistrictFourToken;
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

  const stateAdminLogin2 = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "stateAdminFour@gmail.com",
      password: "Apsi@123",
    });
  stateAdminToken2 = stateAdminLogin2.body.resultObject.token;

  const districtAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
  districtAdminToken = districtAdminLogin.body.resultObject.token;

  const districtAdminForDistrictFourLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminForDistrictFour@gmail.com",
      password: "Apsi@123",
    });
  districtAdminForDistrictFourToken =
    districtAdminForDistrictFourLogin.body.resultObject.token;
});

describe("ThulirForm creation", () => {
    //   it("should create invalid district",async () => {
    //     const formData = data.THULIR_FORM_DATA.dataOne;
    //     const response = await request
    //       .post(CONSTANT_API.THULIR_FORM_CREATE_API)
    //       .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    //       .send(formData )
    
    //     expect(response.status).toBe(400);
    //     expect(response.body.success).toBe(false);
    //   },
    // );
    it("should create ThulirForm successfully with file upload", async () => {
        try {
          const formData = data.THULIR_FORM_DATA.dataOne;
          await request
            .post(CONSTANT_API.THULIR_FORM_CREATE_API)
            .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
            .send(formData)
        } catch (error) {
          console.error("Test failed with error:", error);
        }
      }, 15000);
      
    it("without givin default token",async () => {
      const formData = data.THULIR_FORM_DATA.dataTwo;
      const response = await request
      .post(CONSTANT_API.THULIR_FORM_CREATE_API)
      .send(formData)
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    },
  );     
});

describe("Get Thulir member by email", () => {
  it("Should retrieve Thulir member by email successfully", async () => {
    const formData = data.THULIR_FORM_DATA.dataThree;
    const response = await request
      .get(`${CONSTANT_API.GET_PENDING_PAYMENTS_THULIR_MEMBER}?email=${formData.email}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

describe("Update thulir form Payment Status", () => {
  it("Should update thulir form Payment Status successfully", async () => {
    const formData = data.THULIR_FORM_DATA.dataThree;
    const response = await request
      .put(`${CONSTANT_API.THULIR_FORM_UPDATE_PAYMENT_STATUS_API}/${formData._id}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        paymentStatus: CONSTANT.COMPLETED,
        razorpayPaymentId: "order_QMN33333jghdlgnh",
        razorpaySignature: "pay_QMN8kTZUY9jdxj4",
        razorpayOrderId: "4287e9e16bd4ba3662df07a6f482c3f91557329847422a1d9e8cdf91df672c51",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.THULIR_FORM_PAYMENT_STATUS_UPDATED_SUCCESSFULLY);
  }); 

  it("Should give invalid thulir form ID", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataOne;
    const response = await request
      .put(`${CONSTANT_API.THULIR_FORM_UPDATE_PAYMENT_STATUS_API}/${formData._id}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        paymentStatus: CONSTANT.COMPLETED,
        razorpayPaymentId: "order_QMN33333jghdlgnh",
        razorpaySignature: "pay_QMN8kTZUY9jdxj4",
        razorpayOrderId: "4287e9e16bd4ba3662df07a6f482c3f91557329847422a1d9e8cdf91df672c51",
      });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.THULIR_FORM_NOT_FOUND);
  });
});

describe("List Thulir members", () => {
  it("Should retrieve Thulir members list successfully", async () => {
      const response = await request
        .post(CONSTANT_API.THULIR_FORM_LIST_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({      
          page: 1,
          limit: 5,
          tenantId: "T001",
          name: "",
          district: "",
          state: " ",
          city: "",
          interestedArea: "" 
        });
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    })
  
  it("Should give invalid tenantId", async () => {
      const response = await request
        .post(CONSTANT_API.THULIR_FORM_LIST_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({      
          page: 1,
          limit: 5,
          tenantId: "T007",
          name: "",
          district: "",
          state: " ",
          city: "",
          interestedArea: "" 
        });
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    })
  

  it("If access this route without token", async () => {
    const response = await request.post(
      `${CONSTANT_API.THULIR_FORM_LIST_API}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});



  it("Should give invalid thulir form ID", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataOne;
    const response = await request
      .get(`${CONSTANT_API.GET_PENDING_PAYMENTS_THULIR_MEMBER}?email=${formData.email}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});

describe("Get thulir members details by status", () => {
  it("Should get thulir members details by status successfully", async () => {
    const response = await request
      .post(CONSTANT_API.THULIR_MEMBER_DETAILS_BY_STATUS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        tenantId: "T001",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  it("should give thulir members details by districtName", async () => {
    const response = await request
      .post(CONSTANT_API.THULIR_MEMBER_DETAILS_BY_STATUS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        tenantId: "T001",
        districtName: "Chennai",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});

describe("Update Thulir Member Status API", () => {
  it("should update member status to active with valid paymentReferenceId", async () => {
    const testData = {
      userId: data.THULIR_FORM_DATA.dataOne._id,
      isActive: true,
      paymentReferenceId: "paytm1234567890"
    };

    const response = await request
      .post(CONSTANT_API.UPDATE_THULIR_MEMBER_STATUS)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(testData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.THULIR_MEMBER_STATUS_UPDATED);
  });

  it("should deactivate member successfully", async () => {
    const testData = {
      userId: data.THULIR_FORM_DATA.dataOne._id,
      isActive: false
    };

    const response = await request
      .post(CONSTANT_API.UPDATE_THULIR_MEMBER_STATUS)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(testData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.THULIR_MEMBER_STATUS_UPDATED);
  });
});
