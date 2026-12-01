const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data = require("../data");

let superAdminToken;
let stateAdminToken;
// eslint-disable-next-line no-unused-vars
let districtAdminToken;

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
  superAdminToken = superAdminLogin.body.resultObject.token
  const stateAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
  stateAdminToken = stateAdminLogin.body.resultObject.token
  const districtAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
  districtAdminToken = districtAdminLogin.body.resultObject.token
});

describe("Membership creation", () => {

  it("should return 400 for invalid district", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataOne;

    const response = await request
      .post(CONSTANT_API.MEMBERSHIP_FORM_CREATE_API)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        mobileNumber: formData.mobileNumber,
        name: formData.name,
        district: formData.district, 
        city: formData.city,
        occupation: formData.occupation,
        workLocation: formData.workLocation,
        residentialAddress: formData.residentialAddress,
        pinCode: formData.pinCode,
        age: formData.age,
        state: formData.state,
        interestedArea: formData.interestedArea,
        paymentStatus: formData.paymentStatus,
        razorpayOrderId: formData.razorpayOrderId,
        razorpayPaymentId: formData.razorpayPaymentId,
        razorpaySignature: formData.razorpaySignature,
        participation: formData.participation,
        tenantId: formData.tenantId,
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it("should create MembershipForm successfully (JSON)", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataFour  
    const response = await request
      .post(CONSTANT_API.MEMBERSHIP_FORM_CREATE_API)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        mobileNumber: formData.mobileNumber,
        name: formData.name,
        district: "Covai",
        city: formData.city,
        occupation: formData.occupation,
        workLocation: formData.workLocation,
        residentialAddress: formData.residentialAddress,
        pinCode: formData.pinCode,
        age: formData.age,
        state: formData.state,
        interestedArea: formData.interestedArea,
        paymentStatus: formData.paymentStatus,
        razorpayOrderId: formData.razorpayOrderId,
        razorpayPaymentId: formData.razorpayPaymentId,
        razorpaySignature: formData.razorpaySignature,
        participation: formData.participation,
        tenantId: formData.tenantId,// Optional / Mock string
      });
    expect(response.status).toBe(201); // or your expected status
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.MEMBERSHIP_CREATED);
  });

  it("should return 401 without authorization token", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataTwo;

    const response = await request
      .post(CONSTANT_API.MEMBERSHIP_FORM_CREATE_API)
      .send({
        mobileNumber: formData.mobileNumber,
        name: formData.name,
        district: formData.district,
        city: formData.city,
        occupation: formData.occupation,
        workLocation: formData.workLocation,
        residentialAddress: formData.residentialAddress,
        pinCode: formData.pinCode,
        age: formData.age,
        interestedArea: formData.interestedArea,
        paymentStatus: formData.paymentStatus,
        razorpayOrderId: formData.razorpayOrderId,
        razorpayPaymentId: formData.razorpayPaymentId,
        razorpaySignature: formData.razorpaySignature,
        participation: formData.participation,
        participation: formData.participation,
        tenantId: formData.tenantId,
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });

});


describe("List MemberShip", () => {
  it("Should retrieve Membership list successfully", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_FORM_LIST_API)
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
        .post(CONSTANT_API.MEMBERSHIP_FORM_LIST_API)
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
      `${CONSTANT_API.MEMBERSHIP_FORM_LIST_API}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("get pending payment Membership", () => {
  it("should retrieve pending payment Membership successfully", async () => {
    const response = await request
      .get(`${CONSTANT_API.GET_PENDING_PAYMENTS_MEMBERSHIP}?mobileNumber=${data.MEMBERSHIP_FORM_DATA.dataTwo.mobileNumber}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  it("Should give member not found ", async () => {
    const response = await request
      .get(`${CONSTANT_API.GET_PENDING_PAYMENTS_MEMBERSHIP}?mobileNumber=${data.THULIR_FORM_DATA.dataOne.guideContact}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
})


describe("Update Membership Payment Status", () => {
  it("Should update Membership Payment Status successfully", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataTwo;
    const response = await request
      .put(`${CONSTANT_API.MEMBERSHIP_FORM_UPDATE_PAYMENT_STATUS_API}/${formData._id}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        paymentStatus:CONSTANT.COMPLETED,
        razorpayPaymentId: "order_QMN33333jghdlgnh",
        razorpaySignature: "pay_QMN8kTZUY9jdxj4",
        razorpayOrderId: "4287e9e16bd4ba3662df07a6f482c3f91557329847422a1d9e8cdf91df672c51",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS);
  });
  it("Should give invalid Membership ID", async () => {
    const formData = data.SUBSCRIBER_DATA.subscriberOne;
    const response = await request
      .put(`${CONSTANT_API.MEMBERSHIP_FORM_UPDATE_PAYMENT_STATUS_API}/${formData._id}`)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        paymentStatus:CONSTANT.COMPLETED,
        razorpayPaymentId: "order_QMN33333jghdlgnh",
        razorpaySignature: "pay_QMN8kTZUY9jdxj4",
        razorpayOrderId: "4287e9e16bd4ba3662df07a6f482c3f91557329847422a1d9e8cdf91df672c51",
      });
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.MEMBERSHIP_NOT_FOUND);
  })
})

describe("Membership Stats APIs", () => {
  describe("POST /getMembershipCountWithDistrict", () => {
    it("should return membership counts with district name", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_GET_COUNT_DISTRICT_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({
            tenantId: "T001",
           districtName: "Chennai",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.resultObject).toEqual(
        expect.objectContaining({
          newCount: expect.any(Number),
          Active: expect.any(Number),
          inActive: expect.any(Number)
        })
      );
    });
  });

  describe("POST /getMebershipListWithFilterType", () => {
    it("should return new members created today", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_GET_LIST_WITH_TYPE_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({
          type: "New",
          districtName: "Chennai",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.resultObject)).toBe(true);
    });

    it("should return active members list", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_GET_LIST_WITH_TYPE_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({
          type: "Active"
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.resultObject)).toBe(true);
    });

    it("should return inactive members list", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_GET_LIST_WITH_TYPE_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({
          type: "InActive"
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.resultObject)).toBe(true);
    });

    it("should return 400 if type is missing", async () => {
      const response = await request
        .post(CONSTANT_API.MEMBERSHIP_GET_LIST_WITH_TYPE_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({});
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYLOAD);
    });
  });
});

describe("PUT /updateMembershipStatus",()=>{
  it("should update membership status successfully", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataTwo;
    const response = await request
      .put(`${CONSTANT_API.UPDATE_MEMBERSHIP_STATUS}/${formData._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        isActive: true,
        paymentReferenceId:"Txt-membership-23048r9fjg",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.MEMBERSHIP_STATUS_UPDATED_SUCCESSFULLY);
  });
  it("should return payment reference id is invalid", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataFive;
    const response = await request
      .put(`${CONSTANT_API.UPDATE_MEMBERSHIP_STATUS}/${formData._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        isActive: true,
        paymentReferenceId:"12345",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYMENT_REFERENCE_ID);
  });
  it("should return a payment reference id is required", async () => {
    const formData = data.MEMBERSHIP_FORM_DATA.dataFive
    const response = await request
      .put(`${CONSTANT_API.UPDATE_MEMBERSHIP_STATUS}/${formData._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        isActive: true,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PAYMENT_ID_REQUIRED_TO_ACTIVATE);
  });
  it("should return 400 for invalid membership ID", async () => {
    const formData = data.THULIR_FORM_DATA.dataTwo;
    const response = await request
      .put(`${CONSTANT_API.UPDATE_MEMBERSHIP_STATUS}/${formData._id}123`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        isActive: false,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYLOAD);
  });

  it("should return 404 for invalid membership ID", async () => {
    const formData = data.SUBSCRIBER_DATA.subscriberOne;
    const response = await request
      .put(`${CONSTANT_API.UPDATE_MEMBERSHIP_STATUS}/${formData._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        isActive: true,
        status: CONSTANT.ACTIVE,
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.MEMBERSHIP_NOT_FOUND);
  });
});
