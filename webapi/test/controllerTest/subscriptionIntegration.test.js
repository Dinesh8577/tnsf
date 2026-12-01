const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data = require("../data");

let superAdminToken;
let stateAdminToken;
let stateAdminToken2;
let districtAdminToken;
let districtAdminForDistrictFourToken;
let subscriptionId;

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

describe("Create Subscription", () => {
  it("State admin creates subscription successfully", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        gender: "Male",
        subscriptionType: "Yearly",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },
        discountPercentage:10,
        totalPrice: 1800
        ,
        districtId: data.DISTRICT_DATA.districtFour._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_CREATED);
    subscriptionId = response.body.resultObject._id;
  });

  it("Super admin creates subscription without product Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        type: {
          single: true,
          bulk: false,
        },
        districtId: data.DISTRICT_DATA.districtOne._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PRODUCT_NOT_FOUND);
  });

  it("Super admin creates both online and offline are true in test type", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        class: "",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: true,
        },
        discountPercentage:10,
        totalPrice: 1800,
        districtId: data.DISTRICT_DATA.districtOne._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.TYPE_CONTAIN_INVALID);
  });

  it("Super admin creates both online and offline are false in test type", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        subscriptionType: "Monthly",
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        class: "",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: false,
          bulk: false,
        },
        discountPercentage:10,
        totalPrice: 1800,
        districtId: data.DISTRICT_DATA.districtOne._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.TYPE_CONTAIN_INVALID);
  });

  it("Super admin creates subscription without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        subscriptionType: "Monthly",
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        class: "",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },
        discountPercentage:10,
        totalPrice: 1800,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      CONSTANT.PLEASE_PROVIDE_DISTRICT_ID
    );
  });
});

describe("View Subscription", () => {
  it("Super admin view subscription with invalid subscription id", async () => {
    const response = await request
      .get(`${CONSTANT_API.SUBSCRIPTION_VIEW_API}/670519c3b0d71c6063301bb1`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`${CONSTANT.RECORD_NOT_FOUND}`);
  });

  it("Super admin view subscription with valid subscription id", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.SUBSCRIPTION_VIEW_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.SUBSCRIPTION} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("State admin view subscription with valid subscription id", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.SUBSCRIPTION_VIEW_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.SUBSCRIPTION} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });

  it("District admin view subscription with valid subscription id", async () => {
    const response = await request
      .get(
        `${CONSTANT_API.SUBSCRIPTION_VIEW_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.SUBSCRIPTION} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
    );
  });
});

describe("Update Subscription", () => {
  it("update subscription successfully", async () => {
    const response = await request
      .put(
        `${CONSTANT_API.SUBSCRIPTION_UPDATE_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        gender: "Male",
        subscriptionType: "Yearly",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },discountPercentage:10,
        totalPrice: 1800,
        districtId: data.DISTRICT_DATA.districtTwo._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_UPDATED);
  });

  it("update subscription failed without district Id", async () => {
    const response = await request
      .put(
        `${CONSTANT_API.SUBSCRIPTION_UPDATE_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        subscriptionType: "Monthly",
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        price: "2000",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        class: "",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },
        discountPercentage:10,
        totalPrice: 1800,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      CONSTANT.PLEASE_PROVIDE_DISTRICT_ID
    );
  });

  it("update subscription failed without price", async () => {
    const response = await request
      .put(
        `${CONSTANT_API.SUBSCRIPTION_UPDATE_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataOne._id,
        subscriptionType: "Monthly",
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        class: "",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },discountPercentage:10,
        totalPrice: 1800,
        districtId: data.DISTRICT_DATA.districtOne._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_PRICE);
  });

  it("access route with out token", async () => {
    const response = await request.put(
      `${CONSTANT_API.SUBSCRIPTION_UPDATE_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });

  it("District admin update the subscription while subscriptionType on Approved", async () => {
    const response = await request
      .put(`${CONSTANT_API.SUBSCRIPTION_UPDATE_API}/${data.SUBSCRIPTION_DATA.stateSix._id}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        productId: data.PRODUCT_DATA.productDataFive._id,
        subscriptionType: "Monthly",
        gender: "Male",
        startDate: "2000-05-07T00:00:00.000Z",
        endDate: "2000-06-07T00:00:00.000Z",
        autoRenewal: true,
        numberOfSubscription: 1,
        testType: {
          offline: true,
          online: false,
        },
        price: "2000",
        nameOfInstitution: "",
        headOfInstitution: "",
        type: {
          single: true,
          bulk: false,
        },
        discountPercentage:10,
        totalPrice: 1800,
        districtId: data.DISTRICT_DATA.districtTwo._id,
        firstName: "Siva",
        lastName: "kumar",
        email: "siva@email.com",
        phoneNumber: "1231231231",
        address: "no:2 , ok street",
        postalCode: "600111",
        city: "chennai",
        state: "TamilNadu",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_UPDATED);
  
  })  
});


describe("update subscription status", () => {
  it("update subscription status by state admin", async () => {
    const response = await request
      .post(`${CONSTANT_API.UPDATE_SUBSCRIPTION_STATUS}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        subscriptionId: [subscriptionId],
        subscriptionStatus: "OnHold",
        remarks: "This is new subscription",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.SUBSCRIPTION_STATUS_UPDATED_SUCCESSFULLY}`
    );
  });

  it("update subscription status by state admin without subscription status", async () => {
    const response = await request
      .post(`${CONSTANT_API.UPDATE_SUBSCRIPTION_STATUS}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        subscriptionId: [data.SUBSCRIPTION_DATA.stateOne._id],
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_STATUS
    );
  });

  it("update subscription status by state admin without remarks", async () => {
    const response = await request
      .post(`${CONSTANT_API.UPDATE_SUBSCRIPTION_STATUS}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        subscriptionId:[data.SUBSCRIPTION_DATA.stateOne._id],
        subscriptionStatus: "OnHold",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_REMARKS);
  });

  it("update subscription status by super admin", async () => {
    const response = await request
      .post(`${CONSTANT_API.UPDATE_SUBSCRIPTION_STATUS}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        subscriptionId: [data.SUBSCRIPTION_DATA.stateOne._id],
        subscriptionStatus: "Approved",
        remarks: "This is new subscription",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      CONSTANT.SUBSCRIPTION_STATUS_UPDATED_SUCCESSFULLY
    );
  });
});

describe("active-subscription-count", () => {
  it("District admin access the active subscription count for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });

  it("State admin access the active subscription count for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });

  it("Super admin access the active subscription count for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });

  it("District admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });
  it("State admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        district: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });
  it("Super admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_ACTIVE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });
  it("admin access without token", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${""}`)
      .send({
        districtId: "672203fcaaf4fc68f25d9201",
      });
    expect(response.status).toBe(401);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("upcoming-expire-details", () => {
  it("District admin access the upcoming expire for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });
  it("State admin access the upcoming expire for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });
  it("Super admin access the upcoming expire for next six month.", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ districtId: data.DISTRICT_DATA.districtTwo._id });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_COUNT);
  });
  it("District admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });
  it("State admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });
  it("Super admin access without district Id", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "",
      });
    expect(response.status).toBe(404);
    expect(response.body.errorMessage).toBe(
      CONSTANT.SUBSCRIPTION_DISTRICT_REQUIRED
    );
  });

  it("admin access without token", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_UPCOMING_API)
      .set("Authorization", `Bearer ${""}`)
      .send({
        districtId: "672203fcaaf4fc68f25d9201",
      });
    expect(response.status).toBe(401);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("listSubscription", () => {
  it("Super admin list subscription successfully", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("State Admin list subscription successfully", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("District Admin list subscription successfully", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("user access the route with out token", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
  it("Super Admin list subscription without state name", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription without district name", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("Super Admin list subscription without autoRenewal", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid Subscription", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid subscription type", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid price", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        autoRenewal: true,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid magazineId", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid statue", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("Super Admin list subscription with invalid Subscription Status", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
        subscriptionType: "Monthly",
        magazineId: data.PRODUCT_DATA.productDataOne._id,
        price: "2000",
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
});

describe("Delete Subscription", () => {
  it("Super admin delete product successfully", async () => {
    const response = await request
      .delete(
        `${CONSTANT_API.SUBSCRIPTION_DELETE_API}/${data.SUBSCRIPTION_DATA.stateOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION_DELETED}`);
  });
});

describe("Get subscription Count", () => {
  it("Super admin access the with success response", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION_RETRIEVED}`);
  });
  
  it("Super admin access the with invalid district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "671f515bd99bba17d8221de6",
      })
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });
  it("Super admin access the with not exists district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "671f515bd99bba17d8221de6",
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });
  it("District admin access the with success", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtTwo._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("District admin access the with other's district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.DISTRICT
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
  it("State admin access the with success", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${stateAdminToken2}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("State admin access the with other states's district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtFive._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.DISTRICT
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
});

describe("Get subscription status details", () => {
  it("Super admin access the with success response", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION_RETRIEVED}`);
  });
  it("Super admin access the with invalid district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "671f515bd99bba17d8221de6",
      })
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });
  it("Super admin access the with not exists district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: "671f515bd99bba17d8221de6",
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });
  it("District admin access the with success", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtTwo._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("District admin access the with other's district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.DISTRICT
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
  it("State admin access the with success", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${stateAdminToken2}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("State admin access the with other states's district id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_DISTRICT}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtFive._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.DISTRICT
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
});

describe("Get subscription Count by State", () => {
  it("Super admin access with invalid state id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_ID);
  });

  it("State Admin accesses with their own id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State Admin: Access with state ID that does not belong to them", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.stateTwo._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.STATE
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLocaleLowerCase()}`
    );
  });

  it("State Admin accesses with district ID belonging to their state", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtSix._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State Admin accesses with district ID from another state", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
});

describe("Get subscription status by State", () => {
  it("Super Admin: Access with non-existent state ID", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ stateId: "671f5cfbd99bba17d8221eef" });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("Super admin access with invalid state id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${superAdminToken}`);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_ID);
  });

  it("State Admin accesses with their own id", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State Admin: Access with state ID that does not belong to them", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.stateTwo._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${
        CONSTANT.STATE
      } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLocaleLowerCase()}`
    );
  });

  it("State Admin accesses with district ID belonging to their state", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtSix._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State Admin accesses with district ID from another state", async () => {
    const response = await request
      .post(`${CONSTANT_API.GET_SUBSCRIPTION_STATUS_BY_STATE}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
    );
  });
});

describe("listExpiringSubscriptionCountByNextSixMonths", () => {
  it("State admin list expiring subscription count by next six months for state successfully", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State admin list expiring subscription count by next six months for district successfully", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtFour._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });

  it("State admin list expiring subscription count by next six months for other district", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`);
  });

  it("if state admin list expiring subscription count with invalid District id ", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: "67052730eeffec73d1fc4cc87",
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_NOT_FOUND);
  });

  it("user access the route without token", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("listExpiringSubscriptionDetailsByNextSixMonths", () => {
  it("State admin list expiring subscription details by next six months for state successfully", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.SUBSCRIPTION_RETRIEVED);
  });
  it("user access the route without token", async () => {
    const response = await request
      .post(CONSTANT_API.LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS)
      .send({
        stateId: data.STATE_DATA.dataOne._id,
        districtId: data.DISTRICT_DATA.districtOne._id,
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("Create Bulk Subscription", () => {
  it("District admin creates bulk subscription successfully", async () => {
    const response = await request
      .post(CONSTANT_API.BULK_SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${districtAdminForDistrictFourToken}`)
      .send({
        bulkData: [
          {
            productId: data.PRODUCT_DATA.productDataOne._id,
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },
            discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          },
        ],
      });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe( `${CONSTANT.SUBSCRIPTION}s ${CONSTANT.CREATED_SUCCESSFULLY}`);
  });
  it("District admin creates bulk subscription with some failed", async () => {
    const response = await request
      .post(CONSTANT_API.BULK_SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${districtAdminForDistrictFourToken}`)
      .send({
        bulkData: [
          {
            productId: data.PRODUCT_DATA.productDataOne._id,
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          },
          {
            productId: data.PRODUCT_DATA.productDataOne._id,
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "v",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          },
        ],
      });
    expect(response.status).toBe(207);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.SOME_SUBSCRIPTION_FAILED);
  });
  it("District admin creates bulk subscription with invalid product", async () => {
    const response = await request
      .post(CONSTANT_API.BULK_SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${districtAdminForDistrictFourToken}`)
      .send({
        bulkData: [
          {
            productId:"672b60430f7c9ca9d2cdfcdf",
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          },
          {
            productId: data.PRODUCT_DATA.productDataOne._id,
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          },
        ],
      });
    expect(response.status).toBe(207);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.SOME_SUBSCRIPTION_FAILED);
  });
  it("District admin creates bulk subscription with invalid payload", async () => {
    const response = await request
      .post(CONSTANT_API.BULK_SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${districtAdminForDistrictFourToken}`)
      .send({
        bulkData: [
          {
            productId:"672b60430f7c9ca9d2cdfcdf",
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },
            discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          }
        ],
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYLOAD);
  });
  it("State admin tried creates bulk subscription", async () => {
    const response = await request
      .post(CONSTANT_API.BULK_SUBSCRIPTION_CREATE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        bulkData: [
          {
            productId:"672b60430f7c9ca9d2cdfcdf",
            gender: "Male",
            subscriptionType: "Yearly",
            startDate: "2000-05-07T00:00:00.000Z",
            endDate: "2000-06-07T00:00:00.000Z",
            price: "2000",
            autoRenewal: true,
            numberOfSubscription: 1,
            testType: {
              offline: true,
              online: false,
            },
            nameOfInstitution: "",
            headOfInstitution: "",
            type: {
              single: true,
              bulk: false,
            },
            discountPercentage:10,
            totalPrice: 1800,
            districtId: data.DISTRICT_DATA.districtFour._id,
            firstName: "Siva",
            lastName: "kumar",
            email: "siva@email.com",
            phoneNumber: "1231231231",
            address: "no:2 , ok street",
            postalCode: "600111",
            city: "chennai",
            state: "TamilNadu",
          }
        ],
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYLOAD);
  });
});

describe("District wise subscription count", () => {
  it("Super admin access the countsByDistrict API", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
  it("Super admin access the countsByDistrict API with valid districtId", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtTwo._id
      })
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
  it("Super admin access the countsByDistrict API with invalid districtId", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtId: `6703a6edd17947ed0d56b420`
      })
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(`The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND.toLowerCase()}`);
  });
  it("State admin access the countsByDistrict API", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${stateAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
  it("State admin access the countsByDistrict API", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${stateAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
  it("State admin access the countsByDistrict API with valid districtId", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: data.DISTRICT_DATA.districtFour._id
      })
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
  it("State admin access the countsByDistrict API with invalid districtId", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtId: `6703a6edd17947ed0d56b420`
      })
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe( `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND.toLowerCase()}`);
  });
  it("District admin access the countsByDistrict API", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_DISTRICT)
      .set("Authorization", `Bearer ${districtAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
})

describe("Subscription user count subscribed topic wise", () => {
  it("get the subscription user count topic wise", async () => { 
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_TOPIC)
      .set("Authorization", `Bearer ${stateAdminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });

  it("get the subscription list with topic wise", async () => {
    const response = await request
      .post(CONSTANT_API.SUBSCRIPTION_COUNT_BY_TOPIC)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({ type: "list", topic: data.PRODUCT_DATA.productDataOne.title });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.SUBSCRIPTION} counts ${CONSTANT.RETRIEVED_SUCCESSFULLY}`);
  });
});
