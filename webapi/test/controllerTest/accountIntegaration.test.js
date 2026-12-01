const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const user = require("../../repository/userRepository");
const data  = require("../data");

let superAdminToken;
// eslint-disable-next-line no-unused-vars
let stateAdminToken;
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


describe("Login User", () => {
  it("User should login successfully", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.LOGIN_SUCCESS);
    expect(response.body.resultObject).toHaveProperty("token");
  });
  
  it("User should login with not exist email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "invalid@gmail.com",
      password: "Apsi@123",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_CREDENTIAL);
  });
  
  it("User should login with invalid password", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "invalid",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_CREDENTIAL);
  });
  
  it("User should login with invalid email format", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone",
      password: "Apsi@123",
    });
    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_VALID_EMAIL);
  });

  it("if user login with invalid credential more than three", async () => {
    let response;
    for (let i = 1; i <= 4; i++) {
      response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
        .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
        .send({
          email: "testuserone@gmail.com",
          password: "invalid",
        });
    }
        expect(response.status).toBe(423);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.BLACKLISTED);
  });
  
  it("if user access route without token", async () => {
    let response;
    for (let i = 1; i <= 3; i++) {
      response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
        .send({
          email: "testuserone@gmail.com",
          password: "Apssi@123",
        });
    }
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
 });

 describe("Forgot password", () => {
  it("if the email is existing means request link send to the email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com"
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.FORGOT_PASSWORD_RESPONSE);
  });
  
  it("User should access with not exist email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "invalid@gmail.com"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  });
  
  it("User should access with invalid email format", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone"});
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  });
  
  it("if user access route without token", async () => {
    let response;
      response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
        .send({
          email: "testuserone@gmail.com"
        });
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
 });
 
 describe("resend Forgot password", () => {
  it("if the email is existing means request link send to the email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESEND_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com"
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.FORGOT_PASSWORD_RESPONSE);
  });
  
  it("if directly give resend password", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESEND_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "otherStateAdminOne@gmail.com"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_ALREADY_UPDATED);
  });
  
  it("User should access with not exist email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESEND_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "invalid@gmail.com"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  });
  
  it("User should access with invalid email format", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESEND_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone"});
    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_VALID_EMAIL);
  });
  
  it("if user access route without token", async () => {
    let response;
      response = await request.post(CONSTANT_API.ACCOUNT_RESEND_PASSWORD_API)
        .send({
          email: "testuserone@gmail.com"
        });
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
 });
 
 describe("Verify reset token", () => {
  it("if the email is existing means request link send to the email", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.get(`${CONSTANT_API.ACCOUNT_VERIFY_TOKEN_API}?token=${userToken.passwordToken}`)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.TOKEN_VERIFICATION_MESSAGE);
  });
  
  it("User should access with not exist email", async () => {
    const response = await request.get(`${CONSTANT_API.ACCOUNT_VERIFY_TOKEN_API}?token=invalid`)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_RESET_LINK_INVALID);
  });
  
  it("if user access route without token", async () => {
    const response = await request.get(`${CONSTANT_API.ACCOUNT_VERIFY_TOKEN_API}?token=${'token'}`);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("Reset password", () => {
  
  it("if the user updated password with weak password", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      token: userToken.passwordToken,
      newPassword:'apsi1235'
    });
    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD);
  });

  it("if the user successfully updated password", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      token: userToken.passwordToken,
      newPassword:'Apsi@123'
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PASSWORD_CHANGED_SUCCESS);
  });
  
 it("if the user updated password with invalid token", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      token: "invalid",
      newPassword:'Apsi@123'
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_RESET_LINK_INVALID);
  });
  
  it("if user access route without token", async () => {
    let response;
      response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
        .send({
          email: "testuserone@gmail.com"
        });
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
 });

 describe("Register User", () => {
  it("User should register successfully", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.Registered_SUCCESSFULLY);
    expect(response.body.resultObject).toHaveProperty("_id");
  })

  it("User should not register with same email twice ", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.EMAIL_ALREADY_EXISTS);
  })

  it("User should not register without first name", async () => {
    data.USER_DATA.registerUserData.firstName=""
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_FIRST_NAME);
  })

  it("User should not register without email", async () => {
    data.USER_DATA.registerUserData.email=""
    data.USER_DATA.registerUserData.firstName="TestOne"
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_EMAIL);
  })

  it("User should not register without password", async () => {
    data.USER_DATA.registerUserData.password=""
    data.USER_DATA.registerUserData.firstName="TestOne"
    data.USER_DATA.registerUserData.email="testone@gmail.com"
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_PASSWORD);
  })

  it("User should not register with invalid email format", async () => {
    data.USER_DATA.registerUserData.email="testuserone"
    data.USER_DATA.registerUserData.firstName="TestOne"
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_VALID_EMAIL);
  })

  it("User should not be registered with other role name", async () => {
    data.USER_DATA.registerUserData.email="testone@gmail.com"
    data.USER_DATA.registerUserData.roleName = data.ROLE_DATA[0].roleName;
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.ONLY_MEMBER_CAN_REGISTER);
  })

  it("User should not be registered with invalid role name", async () => {
    data.USER_DATA.registerUserData.roleName = "";
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_ROLE_NAME);
  })

  it("User should not be registered without token", async () => {
    data.USER_DATA.registerUserData.roleName = data.ROLE_DATA[5].roleName;
    const response = await request.post(CONSTANT_API.ACCOUNT_USER_REGISTER_API)
    .send(data.USER_DATA.registerUserData);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  })
 })
 
 
 describe("Renew Token",()=>{
  it("if the token is invalid", async () => {
    const invalid ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2ODRkOGZlZGFlYjBhMzU2OTAzMDc1NSIsImVtYWlsIjoiZGluZXNoQGFwc2lsYWJzLmNvbSIsImNsdWIiOiI2NWI5ZjhmMjIxZjEyYWExYTBhYjczNzQiLCJyb2xlIjoiNjVhN2NhMWMwZDU5ZmIxZjk0OTE2MGM1IiwiaWF0IjoxNzIwMDczMzg0LCJleHAiOjE3MjAwNzQyODR9.7REvc-SeuYfvZo7fz3jOJOb2aV8YhQwnzdpWq8FLVYA";
    const response = await request
      .post(CONSTANT_API.ACCOUNT_RENEW_TOKEN_API)
      .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
      .send({
        token: invalid,
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_JWT);
  });

  it("if the token is valid", async () => {
    const response = await request
      .post(CONSTANT_API.ACCOUNT_RENEW_TOKEN_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        token:superAdminToken,
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.VALID_TOKEN);
  });
 });
